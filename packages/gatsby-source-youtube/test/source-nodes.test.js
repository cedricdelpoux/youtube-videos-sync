import {mkdir, mkdtemp, rm, writeFile} from "node:fs/promises"
import {createRequire} from "node:module"
import {tmpdir} from "node:os"
import {join} from "node:path"

import {afterEach, beforeEach, describe, expect, it, vi} from "vitest"

const require = createRequire(import.meta.url)
const {createSchemaCustomization, sourceNodes} = require("../gatsby-node.js")
const {createNodes} = require("../utils/create-nodes.js")

const video = (id, extra = {}) => ({
  id,
  snippet: {title: `Video ${id}`},
  statistics: {},
  cover: null,
  ...extra,
})

const PLAYLISTS = [
  {
    id: "PL1",
    snippet: {title: "Travel", channelId: "C1"},
    videos: [
      video("v1", {
        snippet: {title: "Peru", tags: ["country:pe"]},
        statistics: {viewCount: "120", likeCount: "7"},
      }),
      video("v2", {statistics: {viewCount: "5", commentCount: "1"}}),
    ],
  },
]

let directory

const createApi = () => ({
  actions: {createNode: vi.fn()},
  createContentDigest: (value) => `digest-${value.id}`,
  createNodeId: (value) => `node-${value}`,
  reporter: {info: vi.fn(), warn: vi.fn(), error: vi.fn(), panic: vi.fn()},
  store: {getState: () => ({program: {directory}})},
})

const create = (api, {playlists = PLAYLISTS, ...options} = {}) =>
  createNodes({
    playlists,
    updateVideo: (video) => video,
    ...api,
    ...options,
  })

const getNodes = ({actions}, type) =>
  actions.createNode.mock.calls
    .map(([node]) => node)
    .filter((node) => node.internal.type === type)

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), "gsy-"))
})

afterEach(async () => {
  vi.unstubAllEnvs()
  await rm(directory, {recursive: true, force: true})
})

describe("createNodes", () => {
  it("creates the playlist and its videos", async () => {
    const api = createApi()

    await create(api)

    expect(getNodes(api, "YoutubePlaylist")).toEqual([
      {
        id: "PL1",
        title: "Travel",
        channelId: "C1",
        videos: ["v1", "v2"],
        internal: {type: "YoutubePlaylist", contentDigest: "digest-PL1"},
      },
    ])
    expect(
      getNodes(api, "YoutubeVideo").map(({id, playlist}) => [id, playlist])
    ).toEqual([
      ["v1", "PL1"],
      ["v2", "PL1"],
    ])
  })

  it("spreads the snippet and turns the statistics into numbers", async () => {
    const api = createApi()

    await create(api)

    const [peru, v2] = getNodes(api, "YoutubeVideo")

    expect(peru).toMatchObject({
      title: "Peru",
      tags: ["country:pe"],
      statistics: {viewCount: 120, likeCount: 7, commentCount: 0},
    })
    expect(peru).not.toHaveProperty("snippet")
    expect(v2.statistics).toEqual({
      viewCount: 5,
      likeCount: 0,
      commentCount: 1,
      dislikeCount: 0,
      favoriteCount: 0,
    })
  })

  it("links the cover of a video as a file node", async () => {
    const api = createApi()
    const cover = join(directory, "covers", "v1.jpg")

    await mkdir(join(directory, "covers"))
    await writeFile(cover, "image")
    await create(api, {
      playlists: [
        {...PLAYLISTS[0], videos: [video("v1", {cover}), video("v2")]},
      ],
    })

    const [v1, v2] = getNodes(api, "YoutubeVideo")
    const [file] = getNodes(api, "File")

    expect(file.absolutePath).toBe(cover)
    expect(api.actions.createNode).toHaveBeenCalledWith(file, {
      name: "gatsby-source-filesystem",
    })
    expect(v1.cover).toBe(file.id)
    expect(v2).not.toHaveProperty("cover")
  })

  it("warns about a cover that cannot be read", async () => {
    const api = createApi()

    await create(api, {
      playlists: [
        {
          ...PLAYLISTS[0],
          videos: [video("v1", {cover: join(directory, "gone.jpg")})],
        },
      ],
    })

    expect(api.reporter.warn).toHaveBeenCalledWith(
      expect.stringContaining("source-youtube:")
    )
    expect(getNodes(api, "YoutubeVideo")[0]).not.toHaveProperty("cover")
  })

  it("lets the site update a video", async () => {
    const api = createApi()

    await create(api, {updateVideo: (video) => ({...video, country: "pe"})})

    expect(getNodes(api, "YoutubeVideo").map(({country}) => country)).toEqual([
      "pe",
      "pe",
    ])
  })

  it("keeps the last playlist of a video held by several", async () => {
    const api = createApi()

    await create(api, {
      playlists: [
        {id: "A", snippet: {}, videos: [video("v1")]},
        {id: "B", snippet: {}, videos: [video("v1")]},
      ],
    })

    expect(getNodes(api, "YoutubeVideo").map(({playlist}) => playlist)).toEqual(
      ["A", "B"]
    )
  })
})

describe("sourceNodes", () => {
  it("stops with the message of the error", async () => {
    const api = createApi()

    vi.stubEnv("GOOGLE_OAUTH_CLIENT_ID", "id")
    vi.stubEnv("GOOGLE_OAUTH_CLIENT_SECRET", "secret")
    vi.stubEnv("YOUTUBE_TOKEN", "")

    await sourceNodes(api, {})

    expect(api.reporter.panic).toHaveBeenCalledWith(
      expect.stringContaining("source-youtube: YOUTUBE_TOKEN not found")
    )
  })

  it("stops with the error when the plugin is in debug mode", async () => {
    const api = createApi()

    vi.stubEnv("GOOGLE_OAUTH_CLIENT_ID", "")

    await sourceNodes(api, {debug: true})

    expect(api.reporter.panic).toHaveBeenCalledWith(
      "source-youtube: ",
      expect.any(Error)
    )
  })
})

describe("createSchemaCustomization", () => {
  it("declares the types of the nodes", () => {
    const createTypes = vi.fn()

    createSchemaCustomization({actions: {createTypes}})

    expect(createTypes.mock.calls[0][0]).toContain(
      "type YoutubeVideo implements Node"
    )
    expect(createTypes.mock.calls[0][0]).toContain("cover: File @link")
  })
})
