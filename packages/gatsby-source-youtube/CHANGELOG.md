## 3.0.0

### Major Changes

- c3ea32c: Delegate the fetching to `youtube-videos-sync`, which keeps the playlists, the videos and the covers in a `.youtube` folder at the root of the site. The options, the nodes and the schema do not change. Node.js 22.12 or later is required, and `gatsby-source-filesystem` 5 is used for the covers. Missing statistics are now `0` instead of `null`, and the new `storeDir` option moves the store.

# 2.5.0

- Updated: Handle covers in source-nodes instead of on-create-node
- Fixed: Max number of videos fetched

# 2.4.0

- Added: Gatsby v4 compatibility

# 2.3.0

- Updated: Statistics are now numbers
- Updated: Cover generation from max available definition

# 2.0.0

- Updated: Source code rewrited from scratch
- Updated: `YoutubeVideo` nodes field `localThumbnail` renamed to `cover`
- Added: `YoutubePlaylist` nodes
- Added: `debug` option
- Added: `updateVideo` option
- Added: `gatsby-source-youtube-token` script for token generation
- Deleted: `maxVideos` option
- Deleted: `apiKey` option

# 1.0.0

The v1 was coded and publish by @jworley
You can find the old repository [here](https://github.com/jworley/gatsby-source-youtube)
Thank you to him to let me make a new version of this plugin
