const path = require("path")

const {DEFAULT_OPTIONS} = require("./constants")
const {createNodes} = require("./create-nodes")

const createLogger = ({reporter, debug}) => ({
  info: (message) => debug && reporter.info(`source-youtube: ${message}`),
  warn: (message) => reporter.warn(`source-youtube: ${message}`),
  error: (message) => reporter.error(`source-youtube: ${message}`),
})

exports.sourceNodes = async (
  {actions, createContentDigest, createNodeId, reporter, store},
  pluginOptions
) => {
  const options = {...DEFAULT_OPTIONS, ...pluginOptions}

  try {
    const {syncYoutube} = await import("youtube-videos-sync")
    const {directory} = store.getState().program
    const {playlists} = await syncYoutube({
      playlistId: options.playlistId || undefined,
      channelId: options.channelId || undefined,
      storeDir: path.resolve(directory, options.storeDir),
      debug: options.debug,
      logger: createLogger({reporter, debug: options.debug}),
    })

    await createNodes({
      playlists,
      updateVideo: options.updateVideo,
      actions,
      createContentDigest,
      createNodeId,
      reporter,
    })
  } catch (e) {
    if (pluginOptions && pluginOptions.debug) {
      reporter.panic(`source-youtube: `, e)
    } else {
      reporter.panic(`source-youtube: ${e.message}`)
    }
  }
}
