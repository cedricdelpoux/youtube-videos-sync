import {beforeEach, expect, test, vi} from "vitest"

import {syncYoutube} from "youtube-videos-sync"

import {youtubeLoader} from "../index.js"

vi.mock("youtube-videos-sync", () => ({syncYoutube: vi.fn()}))

const ROOT = "/site/"

const video = (id, extra = {}) => ({
  id,
  snippet: {title: `Video ${id}`, description: "", channelId: "c1"},
  statistics: {viewCount: "42", likeCount: "3"},
  cover: `/site/.youtube/covers/${id}.jpg`,
  ...extra,
})

const createStore = (entries = {}) => {
  const map = new Map(Object.entries(entries))

  return {
    get: (id) => map.get(id),
    set: vi.fn((entry) => map.set(entry.id, entry)),
    delete: vi.fn((id) => map.delete(id)),
    keys: () => [...map.keys()],
  }
}

const createContext = (store = createStore()) => ({
  store,
  parseData: vi.fn(async ({data}) => data),
  generateDigest: vi.fn((data) => JSON.stringify(data)),
  logger: {info: vi.fn(), warn: vi.fn(), error: vi.fn()},
  config: {root: new URL(`file://${ROOT}`)},
})

beforeEach(() => {
  vi.clearAllMocks()
  syncYoutube.mockResolvedValue({
    playlists: [
      {id: "p1", videos: [video("v1"), video("v2")]},
      {id: "p2", videos: [video("v2")]},
    ],
  })
})

test("syncs the store of the site", async () => {
  await youtubeLoader({playlistId: "p1,p2", storeDir: "data/youtube"}).load(
    createContext()
  )

  expect(syncYoutube).toHaveBeenCalledWith({
    playlistId: "p1,p2",
    storeDir: "/site/data/youtube",
    logger: expect.objectContaining({info: expect.any(Function)}),
  })
})

test("stores one entry per video, with the playlists that hold it", async () => {
  const context = createContext()

  await youtubeLoader().load(context)

  expect(context.store.keys()).toEqual(["v1", "v2"])
  expect(context.store.get("v2").data).toMatchObject({
    id: "v2",
    title: "Video v2",
    playlistIds: ["p1", "p2"],
    statistics: {
      viewCount: 42,
      likeCount: 3,
      commentCount: 0,
      favoriteCount: 0,
    },
  })
})

test("resolves the cover from the covers folder of the store", async () => {
  const context = createContext()

  await youtubeLoader().load(context)

  expect(context.store.get("v1")).toMatchObject({
    filePath: ".youtube/covers/v1.json",
    data: {cover: "./v1.jpg"},
  })
})

test("stores a video without a cover", async () => {
  const context = createContext()

  syncYoutube.mockResolvedValue({
    playlists: [{id: "p1", videos: [video("v1", {cover: null})]}],
  })

  await youtubeLoader().load(context)

  expect(context.store.get("v1").data).not.toHaveProperty("cover")
  expect(context.store.get("v1").filePath).toBeUndefined()
})

test("leaves an entry whose data did not change", async () => {
  const context = createContext()

  await youtubeLoader().load(context)
  context.store.set.mockClear()
  await youtubeLoader().load(context)

  expect(context.store.set).not.toHaveBeenCalled()
})

test("deletes the entries of the videos that are gone", async () => {
  const context = createContext(createStore({gone: {id: "gone"}}))

  await youtubeLoader().load(context)

  expect(context.store.delete).toHaveBeenCalledWith("gone")
  expect(context.store.keys()).toEqual(["v1", "v2"])
})

test("forwards the messages of the sync to the Astro logger", async () => {
  const context = createContext()

  await youtubeLoader().load(context)
  syncYoutube.mock.calls[0][0].logger.warn("careful")

  expect(context.logger.warn).toHaveBeenCalledWith("careful")
})
