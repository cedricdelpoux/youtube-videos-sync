import {expect, test} from "vitest"

import {createYoutubeSchema} from "../lib/schema.js"

const DATA = {
  id: "v1",
  title: "A video",
  description: "About it",
  publishedAt: "2024-05-01T10:00:00Z",
  channelId: "c1",
  channelTitle: "Channel",
  statistics: {
    viewCount: "10",
    likeCount: 2,
    commentCount: 0,
    favoriteCount: 0,
  },
  playlistIds: ["p1"],
}

test("parses the data of a video", () => {
  const data = createYoutubeSchema().parse(DATA)

  expect(data.publishedAt).toBeInstanceOf(Date)
  expect(data.statistics.viewCount).toBe(10)
})

test("keeps the fields it does not know", () => {
  expect(createYoutubeSchema().parse({...DATA, country: "pe"}).country).toBe(
    "pe"
  )
})

test("takes the cover as a path without the image helper", () => {
  expect(createYoutubeSchema().parse({...DATA, cover: "./v1.jpg"}).cover).toBe(
    "./v1.jpg"
  )
})

test("lets the image helper handle the cover", () => {
  const image = () =>
    createYoutubeSchema().shape.title.transform((path) => `image:${path}`)
  const data = createYoutubeSchema({image}).parse({...DATA, cover: "./v1.jpg"})

  expect(data.cover).toBe("image:./v1.jpg")
})

test("refuses a video without a title", () => {
  const {title, ...data} = DATA

  expect(title).toBe("A video")
  expect(() => createYoutubeSchema().parse(data)).toThrow()
})
