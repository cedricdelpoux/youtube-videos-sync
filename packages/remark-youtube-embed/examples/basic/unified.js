import fs from "node:fs/promises"

import rehypeRaw from "rehype-raw"
import rehypeStringify from "rehype-stringify"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import remarkYoutube, {consoleLogger} from "remark-youtube-embed"
import {unified} from "unified"

const markdown = await fs.readFile(new URL("content.md", import.meta.url))

const file = await unified()
  .use(remarkParse)
  .use(remarkYoutube, {debug: true, logger: consoleLogger})
  .use(remarkRehype, {allowDangerousHtml: true})
  .use(rehypeRaw)
  .use(rehypeStringify)
  .process(markdown)

console.log(String(file))
