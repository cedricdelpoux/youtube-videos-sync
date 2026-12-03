import remarkParse from "remark-parse"
import {unified} from "unified"
import {describe, expect, it, vi} from "vitest"

import {transformYoutubeLinks} from "../index.js"

const URL = "https://www.youtube.com/watch?v=GV3MeVtOBGw"

const createParagraph = (url = URL, text = "embed: Peru trip") =>
  `[${text}](${url})`

const createTree = (...paragraphs) =>
  unified().use(remarkParse).parse(paragraphs.join("\n\n"))

const createLogger = () => ({info: vi.fn(), warn: vi.fn(), error: vi.fn()})

describe("html output", () => {
  it("replaces the paragraph with a nocookie iframe", async () => {
    const tree = createTree(createParagraph())

    await transformYoutubeLinks(tree)

    const [node] = tree.children

    expect(node.type).toBe("html")
    expect(node.value).toBe(
      '<iframe src="https://www.youtube-nocookie.com/embed/GV3MeVtOBGw" title="Peru trip" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen style="width: 100%; aspect-ratio: 16/9; border: 0"></iframe>'
    )
  })

  it("keeps the start time", async () => {
    const tree = createTree(createParagraph("https://youtu.be/abc?t=1m30s"))

    await transformYoutubeLinks(tree)

    expect(tree.children[0].value).toContain("embed/abc?start=90")
  })

  it("escapes the title", async () => {
    const tree = createTree(createParagraph(URL, 'embed: "A" \\<b\\> & c'))

    await transformYoutubeLinks(tree)

    expect(tree.children[0].value).toContain(
      'title="&quot;A&quot; &lt;b&gt; &amp; c"'
    )
  })

  it("falls back to a generic title", async () => {
    const tree = createTree(createParagraph(URL, "embed"))

    await transformYoutubeLinks(tree)

    expect(tree.children[0].value).toContain('title="YouTube video"')
  })

  it("can keep the paragraph and replace its link", async () => {
    const tree = createTree(createParagraph())

    await transformYoutubeLinks(tree, {keepParagraph: true})

    expect(tree.children[0].type).toBe("paragraph")
    expect(tree.children[0].children[0].type).toBe("html")
  })

  it("leaves a plain link, a mixed paragraph and other sites", async () => {
    const mixed = `Watch ${createParagraph()}`

    const tree = createTree(
      createParagraph(URL, "video"),
      mixed,
      createParagraph("https://example.com/watch?v=a")
    )

    await transformYoutubeLinks(tree)

    expect(tree.children.map((child) => child.type)).toEqual([
      "paragraph",
      "paragraph",
      "paragraph",
    ])
  })
})

describe("render", () => {
  it("receives the video and returns the markup", async () => {
    const render = vi.fn(() => "<div>custom</div>")
    const tree = createTree(createParagraph("https://youtu.be/abc?t=5"))

    await transformYoutubeLinks(tree, {render})

    expect(render).toHaveBeenCalledWith({
      id: "abc",
      url: "https://youtu.be/abc?t=5",
      title: "Peru trip",
      start: 5,
    })
    expect(tree.children[0]).toEqual({type: "html", value: "<div>custom</div>"})
  })

  it("accepts an async render", async () => {
    const tree = createTree(createParagraph())

    await transformYoutubeLinks(tree, {render: async () => "<p>async</p>"})

    expect(tree.children[0].value).toBe("<p>async</p>")
  })

  it("keeps the link and warns when render fails", async () => {
    const logger = createLogger()
    const tree = createTree(createParagraph())

    await transformYoutubeLinks(tree, {
      render: () => {
        throw new Error("boom")
      },
      logger,
    })

    expect(tree.children[0].type).toBe("paragraph")
    expect(logger.warn).toHaveBeenCalledWith(
      `remark-youtube-embed: EMBED NOK ${URL}`
    )
  })

  it("warns about a render that is not a function", async () => {
    const logger = createLogger()
    const tree = createTree(createParagraph())

    await transformYoutubeLinks(tree, {render: "nope", logger})

    expect(tree.children[0].type).toBe("paragraph")
    expect(logger.warn).toHaveBeenCalledWith(
      "remark-youtube-embed: The `render` option must be a function"
    )
  })
})

describe("mdx output", () => {
  it("emits an iframe JSX element", async () => {
    const tree = createTree(createParagraph())

    await transformYoutubeLinks(tree, {output: "mdx"})

    const [node] = tree.children

    expect(node.type).toBe("mdxJsxFlowElement")
    expect(node.name).toBe("iframe")
    expect(node.attributes.find((a) => a.name === "title").value).toBe(
      "Peru trip"
    )
    expect(node.attributes.map((a) => a.name)).toContain("allowFullScreen")
  })

  it("emits the element of render", async () => {
    const tree = createTree(createParagraph())

    await transformYoutubeLinks(tree, {
      output: "mdx",
      render: ({id, title}) => `<youtube id="${id}" title="${title}" />`,
    })

    expect(tree.children[0]).toMatchObject({
      type: "mdxJsxFlowElement",
      name: "youtube",
    })
  })

  it("keeps the link when the markup is not a single element", async () => {
    const logger = createLogger()
    const tree = createTree(createParagraph())

    await transformYoutubeLinks(tree, {
      output: "mdx",
      render: () => "just text",
      logger,
    })

    expect(tree.children[0].type).toBe("paragraph")
    expect(logger.warn).toHaveBeenCalled()
  })

  it("warns about an unknown output", async () => {
    const logger = createLogger()
    const tree = createTree(createParagraph())

    await transformYoutubeLinks(tree, {output: "jsx", logger})

    expect(tree.children[0].type).toBe("paragraph")
    expect(logger.warn).toHaveBeenCalledWith(
      expect.stringContaining('Invalid `output` option "jsx"')
    )
  })
})

describe("logs", () => {
  it("reports the embeds with debug", async () => {
    const logger = createLogger()

    await transformYoutubeLinks(createTree(createParagraph()), {
      debug: true,
      logger,
    })

    expect(logger.info).toHaveBeenCalledWith(
      `remark-youtube-embed: EMBED OK ${URL}`
    )
  })

  it("stays quiet by default", async () => {
    const logger = createLogger()

    await transformYoutubeLinks(createTree(createParagraph()), {logger})

    expect(logger.info).not.toHaveBeenCalled()
  })
})
