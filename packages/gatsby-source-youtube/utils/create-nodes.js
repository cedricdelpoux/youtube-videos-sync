const {EMPTY_STATISTICS} = require("./constants")
const {handleCover} = require("./handle-cover")

const toStatistics = (statistics = {}) => {
  const numbers = Object.fromEntries(
    Object.entries(statistics).map(([key, value]) => [key, Number(value)])
  )

  return {...EMPTY_STATISTICS, ...numbers}
}

exports.createNodes = async ({
  playlists,
  updateVideo,
  actions: {createNode},
  createContentDigest,
  createNodeId,
  reporter,
}) => {
  for (const {videos, ...playlist} of playlists) {
    createNode({
      id: playlist.id,
      ...playlist.snippet,
      videos: videos.map((video) => video.id),
      internal: {
        type: "YoutubePlaylist",
        contentDigest: createContentDigest(playlist),
      },
    })

    for (const {snippet, statistics, cover, ...fields} of videos) {
      const video = updateVideo({
        ...fields,
        ...snippet,
        statistics: toStatistics(statistics),
      })
      const coverId = await handleCover({
        cover,
        createNode,
        createNodeId,
        reporter,
      })

      if (coverId) {
        video.cover = coverId
      }

      createNode({
        ...video,
        playlist: playlist.id,
        internal: {
          type: "YoutubeVideo",
          contentDigest: createContentDigest(video),
        },
      })
    }
  }
}
