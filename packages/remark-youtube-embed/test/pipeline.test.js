import {compile} from "@mdx-js/mdx"
import rehypeStringify from "rehype-stringify"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import {unified} from "unified"
import {describe, expect, it} from "vitest"

import remarkYoutubeEmbed, {transformYoutubeLinks} from "../index.js"

const markdown = "[embed: Peru](https://youtu.be/abc?t=5)\n\nplain text\n"

const renderSync = ({id, title}) =>
  `<lite-youtube videoid="${id}" playlabel="${title}"></lite-youtube>`

const renderAsync = async (video) => {
  await Promise.resolve()

  return renderSync(video)
}

const renderElement = ({id, title}) => `<youtube id="${id}" title="${title}" />`

const createHtmlProcessor = (options) =>
  unified()
    .use(remarkParse)
    .use(remarkYoutubeEmbed, options)
    .use(remarkRehype, {allowDangerousHtml: true})
    .use(rehypeStringify, {allowDangerousHtml: true})

describe("html pipeline", () => {
  it("embeds the default iframe with processSync", () => {
    const html = String(createHtmlProcessor().processSync(markdown))

    expect(html).toContain(
      '<iframe src="https://www.youtube-nocookie.com/embed/abc?start=5" title="Peru"'
    )
    expect(html).toContain("<p>plain text</p>")
  })

  it("uses a sync render with processSync", () => {
    const html = String(
      createHtmlProcessor({render: renderSync}).processSync(markdown)
    )

    expect(html).toContain(
      '<lite-youtube videoid="abc" playlabel="Peru"></lite-youtube>'
    )
  })

  it("uses an async render with process", async () => {
    const file = await createHtmlProcessor({render: renderAsync}).process(
      markdown
    )

    expect(String(file)).toContain(
      '<lite-youtube videoid="abc" playlabel="Peru"></lite-youtube>'
    )
  })

  it("fails with processSync and an async render", () => {
    expect(() =>
      createHtmlProcessor({render: renderAsync}).processSync(markdown)
    ).toThrow(/process/)
  })

  it("leaves a plain link as a link", () => {
    const html = String(
      createHtmlProcessor().processSync("[video](https://youtu.be/abc)")
    )

    expect(html).toBe('<p><a href="https://youtu.be/abc">video</a></p>')
  })
})

describe("mdx pipeline", () => {
  const compileWith = async (options) =>
    String(
      await compile(markdown, {
        remarkPlugins: [[remarkYoutubeEmbed, {output: "mdx", ...options}]],
      })
    )

  it("compiles the default iframe", async () => {
    const code = await compileWith()

    expect(code).toContain('"iframe"')
    expect(code).toContain("youtube-nocookie.com/embed/abc?start=5")
  })

  it("compiles the element of a sync render", async () => {
    expect(await compileWith({render: renderElement})).toContain(
      "_components.youtube"
    )
  })

  it("compiles the element of an async render", async () => {
    const code = await compileWith({
      render: async (video) => renderElement(video),
    })

    expect(code).toContain("_components.youtube")
  })
})

describe("transformYoutubeLinks", () => {
  const parse = () => unified().use(remarkParse).parse(markdown)

  it("is synchronous with a sync render", () => {
    const tree = parse()

    expect(transformYoutubeLinks(tree)).toBe(tree)
    expect(tree.children[0].type).toBe("html")
  })

  it("returns a promise with an async render", async () => {
    const tree = parse()
    const result = transformYoutubeLinks(tree, {render: renderAsync})

    expect(result).toBeInstanceOf(Promise)
    expect(await result).toBe(tree)
    expect(tree.children[0].type).toBe("html")
  })
})
