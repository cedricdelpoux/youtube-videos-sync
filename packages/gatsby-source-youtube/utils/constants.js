module.exports = {
  DEFAULT_OPTIONS: {
    channelId: null,
    debug: false,
    playlistId: null,
    storeDir: ".youtube",
    updateVideo: (video) => video,
  },
  EMPTY_STATISTICS: {
    commentCount: 0,
    dislikeCount: 0,
    favoriteCount: 0,
    likeCount: 0,
    viewCount: 0,
  },
}
