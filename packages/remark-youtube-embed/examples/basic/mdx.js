import fs from "node:fs/promises"

import {compile} from "@mdx-js/mdx"
import remarkYoutube from "remark-youtube-embed"

const source = await fs.readFile(new URL("content.md", import.meta.url))

// The site maps the <youtube> tag to a component of its own
const file = await compile(source, {
  remarkPlugins: [
    [
      remarkYoutube,
      {
        output: "mdx",
        render: ({id, title, start = 0}) =>
          `<youtube id="${id}" title="${title}" start={${start}} />`,
      },
    ],
  ],
})

console.log(String(file))
