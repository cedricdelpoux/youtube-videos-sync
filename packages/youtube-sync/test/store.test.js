import {mkdir, mkdtemp, readdir, rm, writeFile} from "node:fs/promises"
import {tmpdir} from "node:os"
import {join} from "node:path"

import {afterEach, beforeEach, expect, test} from "vitest"

import {createStore} from "../lib/store.js"

let directory
let store

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), "yt-store-"))
  store = createStore({dir: join(directory, ".youtube")})
})

afterEach(async () => {
  await rm(directory, {recursive: true, force: true})
})

test("reads nothing from an empty store", async () => {
  await store.init()

  expect(await store.readPlaylistIds()).toEqual([])
  expect(await store.readPlaylists()).toEqual([])
  expect(await store.readVideos()).toEqual([])
  expect((await store.readCovers()).size).toBe(0)
})

test("writes the playlists with the ids of their videos", async () => {
  await store.writePlaylist({
    id: "p1",
    snippet: {title: "A"},
    videos: [{id: "v1"}, {id: "v2"}],
  })
  await store.writePlaylistIds(["p1"])

  expect(await store.readPlaylists()).toEqual([
    {id: "p1", snippet: {title: "A"}, videoIds: ["v1", "v2"]},
  ])
  expect(await store.readPlaylistIds()).toEqual(["p1"])
})

test("keeps an id from naming a file outside the store", async () => {
  await store.writeVideo({id: "../../escape"})

  expect(await readdir(join(directory, ".youtube", "videos"))).toEqual([
    "-..-escape.json",
  ])
  expect(await readdir(directory)).toEqual([".youtube"])
})

test("empties a store of another version", async () => {
  await mkdir(join(directory, ".youtube"), {recursive: true})
  await writeFile(
    join(directory, ".youtube", "state.json"),
    JSON.stringify({version: 0})
  )
  await store.writeVideo({id: "v1"})

  await store.init()

  expect(await store.readVideos()).toEqual([])
})

test("refuses a file that is not JSON", async () => {
  await mkdir(join(directory, ".youtube", "videos"), {recursive: true})
  await writeFile(join(directory, ".youtube", "videos", "v1.json"), "{")

  await expect(store.readVideos()).rejects.toThrow("is not valid JSON")
})

test("prunes what is not kept", async () => {
  await store.writePlaylist({id: "p1", videos: []})
  await store.writePlaylist({id: "p2", videos: []})
  await store.writeVideo({id: "v1"})
  await store.writeVideo({id: "v2"})
  await mkdir(store.coversDirectory, {recursive: true})
  await writeFile(join(store.coversDirectory, "v1.jpg"), "")
  await writeFile(join(store.coversDirectory, "v2.jpg"), "")

  await store.prune({playlistIds: ["p1"], videoIds: ["v1"]})

  expect((await store.readPlaylists()).map(({id}) => id)).toEqual(["p1"])
  expect((await store.readVideos()).map(({id}) => id)).toEqual(["v1"])
  expect([...(await store.readCovers()).keys()]).toEqual(["v1"])
})
