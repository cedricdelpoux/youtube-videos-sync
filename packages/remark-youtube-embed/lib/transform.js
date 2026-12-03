import {visit} from "unist-util-visit"

import {getEmbedMarkup} from "./get-embed-markup.js"
import {silentLogger} from "./logger.js"
import {parseEmbedLink} from "./parse-embed-link.js"
import {replaceNode} from "./replace-node.js"
import {toJsxNode} from "./to-jsx-node.js"

const OUTPUTS = ["html", "mdx"]

/**
 * @typedef {object} Video
 * @property {string} id The YouTube video ID
 * @property {string} url The URL of the link
 * @property {string} title The text of the link, without its "embed" prefix
 * @property {number} [start] The start time in seconds
 */

/**
 * @typedef {object} Options
 * @property {(video: Video) => string | Promise<string>} [render] Builds the markup of a video
 * @property {"html" | "mdx"} [output] "mdx" emits JSX nodes instead of HTML ones
 * @property {boolean} [keepParagraph] Replaces only the link, in an HTML pipeline that needs its paragraph
 * @property {boolean} [debug] Logs every embed that succeeds
 * @property {import("./logger.js").Logger} [logger] Nothing is logged by default
 */

const findEmbedLinks = (tree) => {
  const links = []

  visit(tree, "paragraph", (paragraphNode) => {
    if (paragraphNode.children.length !== 1) {
      return
    }

    const [node] = paragraphNode.children
    const video = parseEmbedLink(node)

    if (video) {
      links.push({paragraphNode, node, video})
    }
  })

  return links
}

const isThenable = (value) => typeof value?.then === "function"

/**
 * Replaces the paragraphs that hold a single YouTube embed link, in place.
 * It is synchronous, unless `render` returns a promise.
 *
 * @param {import("mdast").Root} tree
 * @param {Options} [options]
 * @returns {import("mdast").Root | Promise<import("mdast").Root>}
 */
export const transformYoutubeLinks = (tree, options = {}) => {
  const {render, keepParagraph, debug, logger = silentLogger} = options
  const output = options.output || "html"

  if (!OUTPUTS.includes(output)) {
    logger.warn(
      `remark-youtube-embed: Invalid \`output\` option "${output}", expected one of: ${OUTPUTS.join(
        ", "
      )}`
    )
    return tree
  }

  if (render !== undefined && typeof render !== "function") {
    logger.warn("remark-youtube-embed: The `render` option must be a function")
    return tree
  }

  const isJsx = output === "mdx"

  const embed = ({paragraphNode, node, video}) => {
    const replace = (markup) => {
      // The markup replaces the whole paragraph, because a <div> cannot
      // sit inside a <p>
      replaceNode(
        keepParagraph && !isJsx ? node : paragraphNode,
        isJsx ? toJsxNode(markup) : {type: "html", value: markup}
      )

      if (debug) {
        logger.info(`remark-youtube-embed: EMBED OK ${video.url}`)
      }
    }

    // The link stays a link meanwhile
    const warn = () =>
      logger.warn(`remark-youtube-embed: EMBED NOK ${video.url}`)

    try {
      const markup = render
        ? render(video)
        : getEmbedMarkup(video, {jsx: isJsx})

      if (isThenable(markup)) {
        return Promise.resolve(markup).then(replace).catch(warn)
      }

      replace(markup)
    } catch {
      warn()
    }
  }

  const pending = findEmbedLinks(tree).map(embed).filter(isThenable)

  return pending.length ? Promise.all(pending).then(() => tree) : tree
}
