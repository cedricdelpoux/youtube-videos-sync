const ALLOW =
  "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"

const escapeAttribute = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")

/**
 * The default markup: a responsive iframe on the privacy friendly domain.
 *
 * @param {{id: string, title: string, start?: number}} video
 * @param {{jsx?: boolean}} [options] JSX syntax for the style and the attributes
 */
export const getEmbedMarkup = ({id, title, start}, {jsx = false} = {}) => {
  const query = start ? `?start=${start}` : ""
  const attributes = [
    `src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}${query}"`,
    `title="${escapeAttribute(title || "YouTube video")}"`,
    'loading="lazy"',
    `allow="${ALLOW}"`,
    jsx ? "allowFullScreen" : "allowfullscreen",
    jsx
      ? 'style={{width: "100%", aspectRatio: "16/9", border: 0}}'
      : 'style="width: 100%; aspect-ratio: 16/9; border: 0"',
  ]

  return jsx
    ? `<iframe ${attributes.join(" ")} />`
    : `<iframe ${attributes.join(" ")}></iframe>`
}
