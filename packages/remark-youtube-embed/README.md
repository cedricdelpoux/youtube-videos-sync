<div align="center">
  <h1>remark-youtube-embed</h1>
  <br/>
  <p>
    <img src="./logo.svg" alt="remark-youtube-embed" height="100px">
  </p>
  <br/>

[![Npm][badge-npm]][npm]
[![Build Status][badge-build]][actions]
[![Coverage][badge-coverage]][codecov]
[![Downloads][badge-downloads]][npm]
[![PRs welcome][badge-prs]][contributing]
[![MIT license][badge-licence]][licence]
[![Sponsor][badge-sponsor]][sponsor]

</div>

---

Remark plugin to embed [YouTube](https://www.youtube.com/) videos by their URL. It works with any [unified](https://unifiedjs.com/) pipeline (Next.js, Astro, plain `remark`...), and powers [gatsby-remark-youtube](https://github.com/cedricdelpoux/youtube-videos-sync/tree/main/packages/gatsby-remark-youtube). It makes no request and needs no token.

> Requires Node 22.12 or later. The package is ESM only.

## Usage

1. Download `remark-youtube-embed` from the NPM registry:

```shell
npm install remark-youtube-embed
```

2. Add a link to your content, alone in its paragraph:

```md
[embed: my video](https://www.youtube.com/watch?v=VIDEO_ID)

[YOUTUBE EMBED: my video](https://youtu.be/VIDEO_ID?t=1m30s)
```

The link text must contain "embed" (whatever the case), so that a plain link to a video stays a link. The text without its "embed" prefix becomes the `title` of the iframe. These URLs are supported, with or without `www.` or `m.`:

- `youtube.com/watch?v=<id>`
- `youtu.be/<id>`
- `youtube.com/embed/<id>` and `youtube-nocookie.com/embed/<id>`
- `youtube.com/shorts/<id>`

A start time is kept: `t` and `start` accept seconds (`90`), `90s` or `1m30s`, and become the `start` parameter of the embed.

3. Use the plugin in your pipeline. It replaces the paragraph with an HTML node, that `remark-rehype` only keeps with `allowDangerousHtml`, and `rehype-raw` turns into elements:

```js
import rehypeRaw from "rehype-raw"
import rehypeStringify from "rehype-stringify"
import remarkParse from "remark-parse"
import remarkRehype from "remark-rehype"
import remarkYoutube from "remark-youtube-embed"
import {unified} from "unified"

const file = await unified()
  .use(remarkParse)
  .use(remarkYoutube)
  .use(remarkRehype, {allowDangerousHtml: true})
  .use(rehypeRaw)
  .use(rehypeStringify)
  .process(markdown)
```

By default the link becomes a responsive 16/9 iframe on `youtube-nocookie.com`, which sets no cookie until the video is played:

```html
<iframe
  src="https://www.youtube-nocookie.com/embed/VIDEO_ID?start=90"
  title="my video"
  loading="lazy"
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
  allowfullscreen
  style="width: 100%; aspect-ratio: 16/9; border: 0"
></iframe>
```

## Custom markup

Give a `render` function that receives the video (`id`, `url`, `title` and `start` in seconds when there is one) and returns the markup. It may be async.

```js
unified()
  .use(remarkParse)
  .use(remarkYoutube, {
    render: ({id, title}) =>
      `<lite-youtube videoid="${id}" playlabel="${title}"></lite-youtube>`,
  })
```

## Usage with MDX

Set `output: "mdx"` to emit `mdxJsxFlowElement` nodes instead of HTML ones, for an MDX pipeline (`@mdx-js/mdx`, Next.js, Astro...). The plugin goes before the MDX compilation, as a remark plugin.

With `output: "mdx"`, the markup returned by `render` must be a single JSX element, so use `className` instead of `class` and an object for `style`. Every tag goes through the components of your MDX setup, so a custom tag such as `<youtube>` can be mapped to a React component. A capitalized tag must be provided there, otherwise MDX throws.

```js
import {compile} from "@mdx-js/mdx"
import remarkYoutube from "remark-youtube-embed"

await compile(source, {
  remarkPlugins: [
    [
      remarkYoutube,
      {
        output: "mdx",
        render: ({id, title}) => `<youtube id="${id}" title="${title}" />`,
      },
    ],
  ],
})
```

Without `render`, the iframe above is emitted as a JSX element.

## Transforming a tree

`transformYoutubeLinks(tree, options)` does the same on an mdast tree, in place, for the tools that run their own pipeline.

## Compared with remark-youtube

[remark-youtube](https://github.com/pkolt/remark-youtube) also embeds YouTube videos. This table shows how the two differ.

|               | remark-youtube-embed                     | remark-youtube                       |
| ------------- | ---------------------------------------- | ------------------------------------ |
| Trigger       | link text contains "embed"               | any YouTube URL starting a paragraph |
| URLs          | watch, youtu.be, embed, shorts, nocookie | watch, youtu.be                      |
| Start time    | yes                                      | no                                   |
| Size          | responsive 16/9                          | fixed width and height               |
| Domain        | youtube-nocookie.com                     | youtube.com                          |
| MDX           | yes                                      | no                                   |
| Custom markup | `render` option                          | no                                   |

## Options

| Option          | Default  | Description                                                                                                |
| --------------- | -------- | ---------------------------------------------------------------------------------------------------------- |
| `render`        |          | Function receiving the video and returning the markup. An async one needs `process()`, not `processSync()` |
| `output`        | `"html"` | `"html"` for HTML nodes, `"mdx"` for `mdxJsxFlowElement` nodes (MDX v2+)                                   |
| `keepParagraph` | `false`  | Replaces only the link and keeps its paragraph, for the HTML pipelines that expect it. Ignored with `mdx`  |
| `logger`        | silent   | Object with `info`, `warn` and `error`, `consoleLogger` is exported for a quick start                      |
| `debug`         | `false`  | Logs every embed that succeeds, with `logger.info`                                                         |

A link that cannot be turned into an embed, because of a failing `render`, stays a link and logs a warning.

## Examples

[`examples/basic`](./examples/basic) has two small scripts: a plain unified pipeline that prints HTML, and an MDX one that maps a `<youtube>` tag to a component.

## Support this project

<p align="center">
  <a href="https://github.com/cedricdelpoux"><img src="https://images.weserv.nl/?url=github.com/cedricdelpoux.png&w=128&h=128&fit=cover&mask=circle" width="64" height="64" alt="Cédric Delpoux"></a>
</p>

<p align="center">
  Hi, I'm <a href="https://cedricdelpoux.fr/en">Cédric</a>.<br>
  Between my three kids, I maintain <a href="https://github.com/cedricdelpoux?tab=repositories">open source projects</a> during my free time.<br>
  If my work is useful to you, a star, a one-time tip or a monthly sponsorship all help a lot.<br>
  Thank you very much!
</p>

<p align="center">
  <a href="https://thanks.dev/u/gh/cedricdelpoux"><img src="https://img.shields.io/badge/thanks.dev-000000?style=for-the-badge&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyMCI%2BPHBhdGggZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIuNiIgZD0iTTkgMkM2IDIgNS41IDMgNS41IDUuNVY4QzUuNSA5LjMgNC41IDEwIDIgMTBDNC41IDEwIDUuNSAxMC43IDUuNSAxMlYxNC41QzUuNSAxNyA2IDE4IDkgMThNMTUgMkMxOCAyIDE4LjUgMyAxOC41IDUuNVY4QzE4LjUgOS4zIDE5LjUgMTAgMjIgMTBDMTkuNSAxMCAxOC41IDEwLjcgMTguNSAxMlYxNC41QzE4LjUgMTcgMTggMTggMTUgMTgiLz48L3N2Zz4%3D" alt="thanks.dev"></a>
  <a href="https://github.com/sponsors/cedricdelpoux"><img src="https://img.shields.io/badge/GitHub%20Sponsors-ea4aaa?style=for-the-badge&logo=githubsponsors&logoColor=white" alt="GitHub Sponsors"></a>
  <a href="https://ko-fi.com/cedricdelpoux"><img src="https://img.shields.io/badge/Ko--fi-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white" alt="Ko-fi"></a>
  <a href="https://paypal.me/cedricdelpoux"><img src="https://img.shields.io/badge/PayPal-00457C?style=for-the-badge&logo=paypal&logoColor=white" alt="PayPal"></a>
</p>

[badge-npm]: https://img.shields.io/npm/v/remark-youtube-embed.svg?style=flat-square
[badge-downloads]: https://img.shields.io/npm/dt/remark-youtube-embed.svg?style=flat-square
[badge-build]: https://img.shields.io/github/actions/workflow/status/cedricdelpoux/youtube-videos-sync/ci.yml?branch=main&style=flat-square
[badge-coverage]: https://img.shields.io/codecov/c/github/cedricdelpoux/youtube-videos-sync/main.svg?flag=remark-youtube-embed&style=flat-square
[badge-prs]: https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square
[badge-licence]: https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square
[badge-sponsor]: https://img.shields.io/badge/sponsor-%E2%99%A5-ea4aaa.svg?style=flat-square
[npm]: https://www.npmjs.com/package/remark-youtube-embed
[actions]: https://github.com/cedricdelpoux/youtube-videos-sync/actions/workflows/ci.yml
[codecov]: https://app.codecov.io/gh/cedricdelpoux/youtube-videos-sync/tree/main/packages/remark-youtube-embed
[contributing]: https://github.com/cedricdelpoux/youtube-videos-sync/blob/main/CONTRIBUTING.md
[licence]: https://github.com/cedricdelpoux/youtube-videos-sync/blob/main/LICENCE.md
[sponsor]: #support-this-project
