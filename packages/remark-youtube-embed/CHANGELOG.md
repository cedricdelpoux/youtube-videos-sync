# remark-youtube-embed

## 1.0.0

### Major Changes

- d639dbc: Add `remark-youtube-embed`, a remark plugin that turns a YouTube link into an embed. It works with any unified pipeline, such as Next.js, Astro or plain remark, and it also exports `transformYoutubeLinks` for the tools that run their own pipeline. The link needs to be alone in its paragraph, and its text needs to contain "embed". It understands `youtube.com/watch`, `youtu.be`, `youtube.com/embed`, `youtube-nocookie.com/embed` and `youtube.com/shorts` links, and it keeps the start time of the link. The embed is a responsive iframe on `youtube-nocookie.com` by default, and you can give your own `render` function or ask for MDX nodes with `output: "mdx"`.
