import {createRequire} from "node:module"

import {beforeEach, describe, expect, it, vi} from "vitest"

const require = createRequire(import.meta.url)
const plugin = require("../index.js")

const createLink = (url, text = "embed") => ({
  type: "link",
  url,
  children: [{type: "text", value: text}],
})

const createAst = (...paragraphs) => ({
  type: "root",
  children: paragraphs.map((children) => ({type: "paragraph", children})),
})

const createApi = (ast, cache = new Map()) => ({
  markdownAST: ast,
  cache: {
    get: vi.fn(async (key) => cache.get(key)),
    set: vi.fn(async (key, value) => cache.set(key, value)),
  },
  reporter: {success: vi.fn(), warn: vi.fn()},
})

const run = (api, options = {}) => plugin(api, options)

let ast

beforeEach(() => {
  ast = createAst([createLink("https://www.youtube.com/watch?v=GV3MeVtOBGw")])
})

describe("embed links", () => {
  it("turns a YouTube watch link into an iframe", async () => {
    await run(createApi(ast))

    const [node] = ast.children[0].children

    expect(node.type).toBe("html")
    expect(node.value).toContain(
      'src="https://www.youtube.com/embed/GV3MeVtOBGw"'
    )
    expect(node.value).toContain("allowfullscreen")
    expect(node.value).toContain("aspect-ratio: 16/9")
    expect(node).not.toHaveProperty("children")
  })

  it("keeps the URL of an embed link", async () => {
    ast = createAst([
      createLink(
        "https://www.youtube-nocookie.com/embed/vcESp-NkxoI",
        "YOUTUBE EMBED: Peru"
      ),
    ])

    await run(createApi(ast))

    expect(ast.children[0].children[0].value).toContain(
      'src="https://www.youtube-nocookie.com/embed/vcESp-NkxoI"'
    )
  })

  it("allows the web share API in the iframe", async () => {
    await run(createApi(ast))

    expect(ast.children[0].children[0].value).toContain("web-share")
  })

  it("leaves a link without embed in its text", async () => {
    ast = createAst([createLink("https://www.youtube.com/watch?v=a", "video")])

    await run(createApi(ast))

    expect(ast.children[0].children[0].type).toBe("link")
  })

  it("leaves a link to another site", async () => {
    ast = createAst([createLink("https://example.com/watch?v=a")])

    await run(createApi(ast))

    expect(ast.children[0].children[0].type).toBe("link")
  })

  it("leaves a paragraph with more than a link", async () => {
    ast = createAst([
      {type: "text", value: "Watch "},
      createLink("https://www.youtube.com/watch?v=a"),
    ])

    await run(createApi(ast))

    expect(ast.children[0].children[1].type).toBe("link")
  })

  it("leaves a link that is not a URL", async () => {
    ast = createAst([createLink("not a url")])

    await run(createApi(ast))

    expect(ast.children[0].children[0].type).toBe("link")
  })
})

describe("cache", () => {
  it("stores the iframe by URL", async () => {
    const api = createApi(ast)

    await run(api)

    expect(api.cache.set).toHaveBeenCalledWith(
      "https://www.youtube.com/watch?v=GV3MeVtOBGw",
      expect.stringContaining("<iframe")
    )
  })

  it("reuses the iframe it has", async () => {
    const url = "https://www.youtube.com/watch?v=GV3MeVtOBGw"
    const api = createApi(ast, new Map([[url, "<iframe>cached</iframe>"]]))

    await run(api)

    expect(ast.children[0].children[0].value).toBe("<iframe>cached</iframe>")
    expect(api.cache.set).not.toHaveBeenCalled()
  })
})

describe("debug", () => {
  it("reports the embeds", async () => {
    const api = createApi(ast)

    await run(api, {debug: true})

    expect(api.reporter.success).toHaveBeenCalledWith(
      "remark-youtube-embed: EMBED OK https://www.youtube.com/watch?v=GV3MeVtOBGw"
    )
  })

  it("stays quiet by default", async () => {
    const api = createApi(ast)

    await run(api)

    expect(api.reporter.success).not.toHaveBeenCalled()
  })

  it("warns when the cache fails", async () => {
    const api = createApi(ast)

    api.cache.get.mockRejectedValue(new Error("cache"))

    await run(api, {debug: true})

    expect(api.reporter.warn).toHaveBeenCalledWith(
      "remark-youtube-embed: EMBED NOK https://www.youtube.com/watch?v=GV3MeVtOBGw"
    )
    expect(ast.children[0].children[0].type).toBe("link")
  })

  it("warns when the tree is not readable", async () => {
    const api = createApi(ast)

    api.markdownAST = null

    await run(api)

    expect(api.reporter.warn).toHaveBeenCalledWith(
      expect.stringContaining("remark-youtube-embed:")
    )
  })
})
