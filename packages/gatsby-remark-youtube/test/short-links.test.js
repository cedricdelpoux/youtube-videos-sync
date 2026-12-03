import {createRequire} from "node:module"

import {describe, expect, it, vi} from "vitest"

const require = createRequire(import.meta.url)
const plugin = require("../index.js")

const embed = async (url) => {
  const ast = {
    type: "root",
    children: [
      {
        type: "paragraph",
        children: [
          {type: "link", url, children: [{type: "text", value: "embed"}]},
        ],
      },
    ],
  }

  await plugin(
    {
      markdownAST: ast,
      cache: {get: vi.fn(async () => undefined), set: vi.fn()},
      reporter: {success: vi.fn(), warn: vi.fn()},
    },
    {}
  )

  return ast.children[0].children[0].value
}

describe("links that are not embeddable as they are", () => {
  it.each([
    [
      "https://youtu.be/GV3MeVtOBGw",
      "https://www.youtube.com/embed/GV3MeVtOBGw",
    ],
    [
      "https://youtu.be/GV3MeVtOBGw?t=1m30s",
      "https://www.youtube.com/embed/GV3MeVtOBGw?start=90",
    ],
    [
      "https://www.youtube.com/shorts/GV3MeVtOBGw",
      "https://www.youtube.com/embed/GV3MeVtOBGw",
    ],
    [
      "https://www.youtube.com/shorts/GV3MeVtOBGw?t=42",
      "https://www.youtube.com/embed/GV3MeVtOBGw?start=42",
    ],
  ])("embeds %s", async (url, src) => {
    expect(await embed(url)).toContain(`<iframe src="${src}" frameborder="0"`)
  })
})
