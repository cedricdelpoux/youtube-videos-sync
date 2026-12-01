import {beforeEach, expect, test, vi} from "vitest"

import {readYoutube} from "youtube-videos-sync/store"

import {getPlaylists, getVideo, getVideos} from "../lib/videos.js"

vi.mock("youtube-videos-sync/store", () => ({readYoutube: vi.fn()}))

beforeEach(() => {
  vi.clearAllMocks()
  delete process.env.NEXT_YOUTUBE_OPTIONS
  readYoutube.mockResolvedValue([
    {
      id: "p1",
      videos: [
        {
          id: "v1",
          snippet: {title: "One"},
          statistics: {viewCount: "10"},
          cover: "/site/.youtube/covers/v1.jpg",
        },
        {id: "v2", snippet: {title: "Two"}, cover: null},
      ],
    },
    {id: "p2", videos: [{id: "v2", cover: null}]},
  ])
})

test("reads the store with the covers turned into URLs", async () => {
  const playlists = await getPlaylists()

  expect(readYoutube).toHaveBeenCalledWith({storeDir: ".youtube"})
  expect(playlists[0].videos[0].cover).toBe("/youtube/v1.jpg")
  expect(playlists[0].videos[1].cover).toBeNull()
})

test("spreads the snippet and turns the statistics into numbers", async () => {
  const [{videos}] = await getPlaylists()

  expect(videos[0]).toMatchObject({
    id: "v1",
    title: "One",
    statistics: {viewCount: 10, likeCount: 0},
  })
  expect(videos[0]).not.toHaveProperty("snippet")
})

test("gives each video the playlists that hold it", async () => {
  const [first] = await getPlaylists()

  expect(first.videos.map(({playlistIds}) => playlistIds)).toEqual([
    ["p1"],
    ["p1", "p2"],
  ])
})

test("lists each video once", async () => {
  expect((await getVideos()).map(({id}) => id)).toEqual(["v1", "v2"])
})

test("finds a video by id", async () => {
  expect((await getVideo("v2")).id).toBe("v2")
  expect(await getVideo("missing")).toBeNull()
})

test("follows the paths of the config", async () => {
  process.env.NEXT_YOUTUBE_OPTIONS = JSON.stringify({
    storeDir: "data",
    publicDir: "public/covers",
  })

  const [first] = await getPlaylists()

  expect(readYoutube).toHaveBeenCalledWith({storeDir: "data"})
  expect(first.videos[0].cover).toBe("/covers/v1.jpg")
})

test("takes the paths it is given before the config", async () => {
  await getPlaylists({storeDir: "other"})

  expect(readYoutube).toHaveBeenCalledWith({storeDir: "other"})
})
