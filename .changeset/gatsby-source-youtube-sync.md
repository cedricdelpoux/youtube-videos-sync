---
"gatsby-source-youtube": major
---

Delegate the fetching to `youtube-sync`, which keeps the playlists, the videos and the covers in a `.youtube` folder at the root of the site. The options, the nodes and the schema do not change. Node.js 22.12 or later is required, and `gatsby-source-filesystem` 5 is used for the covers. Missing statistics are now `0` instead of `null`, and the new `storeDir` option moves the store.
