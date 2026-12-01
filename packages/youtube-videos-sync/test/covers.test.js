import {mkdtemp, readFile, readdir, rm} from "node:fs/promises"
import {tmpdir} from "node:os"
import {join} from "node:path"

import {afterEach, beforeEach, expect, test, vi} from "vitest"

import {downloadCover, getCoverUrl} from "../lib/covers.js"

let directory

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), "yt-covers-"))
})

afterEach(async () => {
  vi.unstubAllGlobals()
  await rm(directory, {recursive: true, force: true})
})

test("picks the largest thumbnail", () => {
  const thumbnails = {
    default: {url: "default"},
    high: {url: "high"},
    standard: {url: "standard"},
  }

  expect(getCoverUrl({snippet: {thumbnails}})).toBe("standard")
  expect(
    getCoverUrl({snippet: {thumbnails: {maxres: {url: "max"}, ...thumbnails}}})
  ).toBe("max")
})

test("has no cover without thumbnails", () => {
  expect(getCoverUrl({snippet: {}})).toBeNull()
  expect(getCoverUrl({})).toBeNull()
})

test("writes the cover named after the video, with the extension of its type", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(
      async () =>
        new Response("image", {headers: {"content-type": "image/webp"}})
    )
  )

  const file = await downloadCover({
    url: "https://i.ytimg.com/vi/v1/maxres.jpg",
    directory,
    id: "v1",
  })

  expect(file).toBe(join(directory, "v1.webp"))
  expect(await readFile(file, "utf8")).toBe("image")
  expect(await readdir(directory)).toEqual(["v1.webp"])
})

test("falls back to the extension of the URL", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("image"))
  )

  const file = await downloadCover({
    url: "https://i.ytimg.com/vi/v1/cover.png",
    directory,
    id: "v1",
  })

  expect(file).toBe(join(directory, "v1.png"))
})

test("fails when the image is not found", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response("", {status: 404}))
  )

  await expect(
    downloadCover({
      url: "https://i.ytimg.com/vi/v1/maxres.jpg",
      directory,
      id: "v1",
    })
  ).rejects.toThrow("answered 404")
})
