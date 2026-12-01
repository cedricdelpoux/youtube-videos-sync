import {mkdtemp, mkdir, readdir, rm, writeFile} from "node:fs/promises"
import {tmpdir} from "node:os"
import {join} from "node:path"

import {afterEach, beforeEach, expect, test, vi} from "vitest"

vi.mock("youtube-videos-sync", () => ({syncYoutube: vi.fn()}))

let directory
let covers
let syncYoutube
let withYoutube

const sleep = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds))

beforeEach(async () => {
  // The config syncs once per process: every test needs a fresh module
  vi.resetModules()
  ;({syncYoutube} = await import("youtube-videos-sync"))
  ;({withYoutube} = await import("../index.js"))
  vi.spyOn(console, "log").mockImplementation(() => {})
  delete process.env.NEXT_YOUTUBE_SYNCED
  directory = await mkdtemp(join(tmpdir(), "next-youtube-"))
  covers = join(directory, "covers")
  await mkdir(covers)
  await writeFile(join(covers, "v1.jpg"), "image")
  syncYoutube.mockResolvedValue({
    playlists: [
      {
        id: "p1",
        videos: [
          {id: "v1", cover: join(covers, "v1.jpg")},
          {id: "v2", cover: null},
        ],
      },
    ],
    videosCount: 2,
  })
})

afterEach(async () => {
  vi.restoreAllMocks()
  await rm(directory, {recursive: true, force: true})
})

test("syncs when the dev server starts and copies the covers", async () => {
  const publicDir = join(directory, "public", "youtube")
  const config = withYoutube(
    {},
    {publicDir: "public/youtube", storeDir: "store"}
  )
  const previous = process.cwd()

  process.chdir(directory)
  try {
    await config("phase-development-server", {})
  } finally {
    process.chdir(previous)
  }

  expect(syncYoutube).toHaveBeenCalledWith(
    expect.objectContaining({storeDir: "store", logger: expect.any(Object)})
  )
  expect(await readdir(publicDir)).toEqual(["v1.jpg"])
})

test("does not sync for another phase", async () => {
  const config = withYoutube({})

  await config("phase-production-server", {})

  expect(syncYoutube).not.toHaveBeenCalled()
})

test("syncs once for the workers that load the config again", async () => {
  const previous = process.cwd()

  process.chdir(directory)
  try {
    await withYoutube({})("phase-production-build", {})
    await sleep(0)
    await withYoutube({})("phase-production-build", {})
  } finally {
    process.chdir(previous)
  }

  expect(syncYoutube).toHaveBeenCalledTimes(1)
})

test("returns the config it wraps", async () => {
  const nextConfig = {reactStrictMode: true}

  expect(await withYoutube(nextConfig)("phase-production-server", {})).toBe(
    nextConfig
  )
  expect(
    await withYoutube((phase) => ({phase}))("phase-production-server", {})
  ).toEqual({phase: "phase-production-server"})
})

test("refuses a public directory outside public", () => {
  expect(() => withYoutube({}, {publicDir: "static/youtube"})).toThrow(
    '"publicDir" must be inside "public"'
  )
})
