import {parseStart} from "./parse-start.js"

const WATCH_HOSTS = ["youtube.com", "www.youtube.com", "m.youtube.com"]
const NOCOOKIE_HOSTS = ["youtube-nocookie.com", "www.youtube-nocookie.com"]
const SHORT_HOSTS = ["youtu.be", "www.youtu.be"]

const ID = /^[\w-]+$/
const EMBED_PATH = /^\/(embed|shorts)\/([\w-]+)\/?$/
const SHORT_PATH = /^\/([\w-]+)\/?$/

const hasEmbedText = (node) =>
  node.children.length === 1 &&
  typeof node.children[0].value === "string" &&
  node.children[0].value.toLowerCase().includes("embed")

const getId = ({hostname, pathname, searchParams}) => {
  if (SHORT_HOSTS.includes(hostname)) {
    return pathname.match(SHORT_PATH)?.[1]
  }

  if (WATCH_HOSTS.includes(hostname) && pathname === "/watch") {
    const id = searchParams.get("v")

    return ID.test(id) ? id : undefined
  }

  const match = pathname.match(EMBED_PATH)

  if (!match) {
    return undefined
  }

  const [, kind, id] = match

  // Shorts have no nocookie page
  if (
    WATCH_HOSTS.includes(hostname) ||
    (NOCOOKIE_HOSTS.includes(hostname) && kind === "embed")
  ) {
    return id
  }

  return undefined
}

// "YOUTUBE EMBED: my video" and "my video embed" are both "my video"
const getTitle = (text) =>
  text
    .replace(/^\s*(youtube\s+)?embed\s*[:\-–]?\s*/i, "")
    .replace(/\s*[:\-–]?\s*embed\s*$/i, "")
    .trim()

export const parseEmbedLink = (node) => {
  if (node.type !== "link" || !hasEmbedText(node)) {
    return null
  }

  try {
    const url = new URL(node.url)
    const id = url.protocol.startsWith("http") && getId(url)

    if (!id) {
      return null
    }

    const start = parseStart(
      url.searchParams.get("start") ?? url.searchParams.get("t")
    )

    return {
      id,
      url: node.url,
      title: getTitle(node.children[0].value),
      start,
    }
  } catch {
    return null
  }
}
