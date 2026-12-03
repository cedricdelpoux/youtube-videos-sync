import {transformYoutubeLinks} from "./lib/transform.js"

export {consoleLogger, silentLogger} from "./lib/logger.js"
export {transformYoutubeLinks}

/**
 * Unified plugin that turns the YouTube links of a document into embeds.
 *
 * @param {import("./lib/transform.js").Options} [options]
 */
export default function remarkYoutube(options) {
  return (tree) => transformYoutubeLinks(tree, options)
}
