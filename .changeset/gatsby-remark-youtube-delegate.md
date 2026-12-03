---
"gatsby-remark-youtube": patch
---

Delegate the work to the new `remark-youtube-embed` package. The options and the markup of the plugin stay the same. Links to `youtu.be/ID` and `youtube.com/shorts/ID` are now embedded with a working iframe, and their start time is kept. Playlist and channel links, which could never be embedded, stay links.
