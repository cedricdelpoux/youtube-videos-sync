import {describe, expect, it} from "vitest"

import {parseEmbedLink} from "../lib/parse-embed-link.js"
import {parseStart} from "../lib/parse-start.js"

const link = (url, text = "embed") => ({
  type: "link",
  url,
  children: [{type: "text", value: text}],
})

describe("accepted URLs", () => {
  it.each([
    "https://www.youtube.com/watch?v=GV3MeVtOBGw",
    "https://youtube.com/watch?v=GV3MeVtOBGw",
    "https://m.youtube.com/watch?v=GV3MeVtOBGw&list=PL1",
    "https://youtu.be/GV3MeVtOBGw",
    "https://youtu.be/GV3MeVtOBGw?si=abc",
    "https://www.youtube.com/embed/GV3MeVtOBGw",
    "https://www.youtube-nocookie.com/embed/GV3MeVtOBGw",
    "https://youtube-nocookie.com/embed/GV3MeVtOBGw/",
    "https://www.youtube.com/shorts/GV3MeVtOBGw",
    "https://m.youtube.com/shorts/GV3MeVtOBGw",
  ])("reads the ID of %s", (url) => {
    expect(parseEmbedLink(link(url))).toMatchObject({id: "GV3MeVtOBGw", url})
  })

  it.each([
    "https://example.com/watch?v=GV3MeVtOBGw",
    "https://www.youtube.com/playlist?list=PL1",
    "https://www.youtube.com/watch",
    "https://www.youtube.com/@channel",
    "https://www.youtube-nocookie.com/shorts/GV3MeVtOBGw",
    "https://evil.com/youtube.com/embed/GV3MeVtOBGw",
    "ftp://youtu.be/GV3MeVtOBGw",
    "not a url",
  ])("rejects %s", (url) => {
    expect(parseEmbedLink(link(url))).toBeNull()
  })
})

describe("link text", () => {
  it("needs embed in the text, whatever the case", () => {
    const url = "https://youtu.be/a"

    expect(parseEmbedLink(link(url, "video"))).toBeNull()
    expect(parseEmbedLink(link(url, "EmBeD"))).not.toBeNull()
  })

  it("needs a single text child", () => {
    const node = link("https://youtu.be/a")

    node.children.push({type: "text", value: " embed"})

    expect(parseEmbedLink(node)).toBeNull()
  })

  it("ignores a node that is not a link", () => {
    expect(parseEmbedLink({type: "text", value: "embed"})).toBeNull()
  })

  it.each([
    ["YOUTUBE EMBED: Peru", "Peru"],
    ["embed: my video", "my video"],
    ["Embed - my video", "my video"],
    ["my video embed", "my video"],
    ["embed", ""],
  ])("takes the title of %s", (text, title) => {
    expect(parseEmbedLink(link("https://youtu.be/a", text)).title).toBe(title)
  })
})

describe("start time", () => {
  it.each([
    ["https://youtu.be/a?t=90", 90],
    ["https://youtu.be/a?t=90s", 90],
    ["https://www.youtube.com/watch?v=a&t=1m30s", 90],
    ["https://www.youtube.com/embed/a?start=42", 42],
    ["https://youtu.be/a?t=0", undefined],
    ["https://youtu.be/a?t=soon", undefined],
    ["https://youtu.be/a", undefined],
  ])("reads %s as %s", (url, start) => {
    expect(parseEmbedLink(link(url)).start).toBe(start)
  })

  it("reads hours, minutes and seconds", () => {
    expect(parseStart("1h2m3s")).toBe(3723)
    expect(parseStart("2m")).toBe(120)
    expect(parseStart("")).toBeUndefined()
    expect(parseStart(null)).toBeUndefined()
  })
})
