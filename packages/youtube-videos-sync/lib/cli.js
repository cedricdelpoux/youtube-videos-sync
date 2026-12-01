import {parseArgs} from "node:util"

import {syncYoutube} from "./sync.js"

const USAGE = `Usage: youtube-videos-sync [options]

Sync YouTube playlists, their videos and their covers to a local directory.
Without --playlist-id and --channel-id, the playlists of the account that
generated YOUTUBE_TOKEN are synced.

Options:
  --playlist-id <ids>  Comma-separated playlist ids (or YOUTUBE_PLAYLIST_ID)
  --channel-id <ids>   Comma-separated channel ids (or YOUTUBE_CHANNEL_ID)
  --store-dir <dir>    Where everything is kept (default: .youtube)
  --skip-covers        Leave the covers out
  --debug              Log the progress of every step
  --help               Show this help
`

/**
 * @param {string[]} args
 * @param {{env?: Record<string, string | undefined>, logger?: import("./options.js").Logger}} [context]
 */
export async function runCli(args, {env = process.env, logger = console} = {}) {
  const {values} = parseArgs({
    args,
    options: {
      "playlist-id": {type: "string"},
      "channel-id": {type: "string"},
      "store-dir": {type: "string"},
      "skip-covers": {type: "boolean"},
      debug: {type: "boolean"},
      help: {type: "boolean"},
    },
  })

  if (values.help) {
    logger.info(USAGE)
    return
  }

  const {playlists, videosCount, coversCount, downloadedCoversCount} =
    await syncYoutube({
      logger,
      playlistId: values["playlist-id"] ?? env.YOUTUBE_PLAYLIST_ID,
      channelId: values["channel-id"] ?? env.YOUTUBE_CHANNEL_ID,
      storeDir: values["store-dir"],
      skipCovers: values["skip-covers"],
      debug: values.debug,
    })

  logger.info(
    `${playlists.length} playlists, ${videosCount} videos ` +
      `and ${coversCount} covers (${downloadedCoversCount} downloaded)`
  )
}
