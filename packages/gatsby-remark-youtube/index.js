const OLD_STYLE = "width: 100%;aspect-ratio: 16/9;"
const OLD_ALLOW =
  "accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture;web-share"

// The markup this plugin always had, kept so that existing sites do not change
const getEmbedCode = ({id, url, start}) => {
  const urlObject = new URL(url)
  const videoId = urlObject.searchParams.get("v")
  const {host, pathname} = urlObject

  let src = url

  if (host && videoId) {
    src = `https://${host}/embed/${videoId}`
  } else if (!pathname.startsWith("/embed/")) {
    // youtu.be and shorts links are not embeddable as they are
    src = `https://www.youtube.com/embed/${id}${start ? `?start=${start}` : ""}`
  }

  return `<iframe src="${src}" frameborder="0" allow="${OLD_ALLOW}" allowfullscreen style="${OLD_STYLE}"></iframe>`
}

module.exports = async ({markdownAST, cache, reporter}, pluginOptions) => {
  try {
    const {transformYoutubeLinks} = await import("remark-youtube-embed")

    await transformYoutubeLinks(markdownAST, {
      ...pluginOptions,
      output: "html",
      keepParagraph: true,
      render: async (video) => {
        const {url} = video
        let html = await cache.get(url)

        if (!html) {
          html = getEmbedCode(video)

          await cache.set(url, html)
        }

        return html
      },
      logger: {
        info: (message) => reporter.success(message),
        warn: (message) => reporter.warn(message),
        error: (message) => reporter.warn(message),
      },
    })
  } catch (e) {
    reporter.warn(`remark-youtube-embed: ${e.message}`)
  }

  return markdownAST
}
