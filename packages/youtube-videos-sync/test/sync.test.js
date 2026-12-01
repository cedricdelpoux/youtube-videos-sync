import {mkdtemp, readdir, rm} from "node:fs/promises"
import {tmpdir} from "node:os"
import {join} from "node:path"

import {afterEach, beforeEach, expect, test, vi} from "vitest"

import {getAuth} from "../lib/auth.js"
import {readYoutube} from "../lib/read.js"
import {syncYoutube} from "../lib/sync.js"
import {
  createClient,
  fetchPlaylists,
  fetchPlaylistVideos,
} from "../lib/youtube.js"

vi.mock("../lib/auth.js", () => ({getAuth: vi.fn()}))
vi.mock("../lib/youtube.js", () => ({
  createClient: vi.fn(),
  fetchPlaylists: vi.fn(),
  fetchPlaylistVideos: vi.fn(),
}))

const logger = {info: vi.fn(), warn: vi.fn(), error: vi.fn()}
const video = (id, extra = {}) => ({
  id,
  snippet: {title: id, thumbnails: {high: {url: `https://img/${id}.jpg`}}},
  ...extra,
})

let directory
let storeDir

const sync = (options) => syncYoutube({logger, storeDir, ...options})

beforeEach(async () => {
  vi.clearAllMocks()
  directory = await mkdtemp(join(tmpdir(), "yt-sync-"))
  storeDir = join(directory, ".youtube")
  getAuth.mockResolvedValue("auth")
  createClient.mockReturnValue("youtube")
  fetchPlaylists.mockResolvedValue([
    {id: "p1", snippet: {title: "First"}},
    {id: "p2", snippet: {title: "Second"}},
  ])
  fetchPlaylistVideos.mockImplementation(async ({playlistId}) =>
    playlistId === "p1" ? [video("v1"), video("v2")] : [video("v2")]
  )
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url) =>
      url.endsWith("v2.jpg")
        ? new Response("", {status: 404})
        : new Response("image", {headers: {"content-type": "image/jpeg"}})
    )
  )
})

afterEach(async () => {
  vi.unstubAllGlobals()
  await rm(directory, {recursive: true, force: true})
})

test("syncs the playlists, their videos and the covers", async () => {
  const result = await sync({playlistId: "p1,p2"})

  expect(fetchPlaylists).toHaveBeenCalledWith({
    youtube: "youtube",
    filter: expect.objectContaining({playlistId: "p1,p2"}),
  })
  expect(result.videosCount).toBe(2)
  expect(result.downloadedCoversCount).toBe(1)
  expect(
    result.playlists.map(({id, videos}) => [id, videos.map(({id}) => id)])
  ).toEqual([
    ["p1", ["v1", "v2"]],
    ["p2", ["v2"]],
  ])
  expect(result.playlists[0].videos[0].cover).toBe(
    join(storeDir, "covers", "v1.jpg")
  )
  expect(result.playlists[0].videos[1].cover).toBeNull()
  expect(logger.warn).toHaveBeenCalledWith(expect.stringContaining("v2"))
})

test("reads back what it stored", async () => {
  const {playlists} = await sync({})

  expect(await readYoutube({storeDir})).toEqual(playlists)
})

test("uses the auth it is given", async () => {
  await sync({auth: "given"})

  expect(getAuth).not.toHaveBeenCalled()
  expect(createClient).toHaveBeenCalledWith("given")
})

test("downloads a cover once", async () => {
  await sync({})
  fetch.mockClear()
  await sync({})

  expect(fetch).toHaveBeenCalledTimes(1)
})

test("leaves the covers out", async () => {
  const result = await sync({skipCovers: true})

  expect(fetch).not.toHaveBeenCalled()
  expect(result.coversCount).toBe(0)
})

test("prunes what the playlists no longer hold", async () => {
  await sync({})
  fetchPlaylists.mockResolvedValue([{id: "p1", snippet: {title: "First"}}])
  fetchPlaylistVideos.mockResolvedValue([video("v1")])

  await sync({})

  expect(await readdir(join(storeDir, "videos"))).toEqual(["v1.json"])
  expect(await readdir(join(storeDir, "playlists"))).toEqual(["p1.json"])
  expect(await readdir(join(storeDir, "covers"))).toEqual(["v1.jpg"])
})

test("keeps the store when no playlist is found", async () => {
  await sync({})
  fetchPlaylists.mockResolvedValue([])

  await sync({})

  expect(await readdir(join(storeDir, "videos"))).toEqual([
    "v1.json",
    "v2.json",
  ])
})

test("logs the progress in debug mode only", async () => {
  await sync({})
  expect(logger.info).not.toHaveBeenCalled()

  await sync({debug: true})
  expect(logger.info).toHaveBeenCalledWith("2 playlists found")
})
