## 2.0.1

### Patch Changes

- 312d03a: Delegate the work to the new `remark-youtube-embed` package. The options and the markup of the plugin stay the same. Links to `youtu.be/ID` and `youtube.com/shorts/ID` are now embedded with a working iframe, and their start time is kept. Playlist and channel links, which could never be embedded, stay links.
- Updated dependencies [d639dbc]
  - remark-youtube-embed@1.0.0

## 2.0.0

### Major Changes

- 9dcaf75: Require Node.js 22.12 or later, and declare Gatsby as a peer dependency. The plugin embeds the same links as before.

# 1.4.0

-   Added: **Gatsby v5** compatibility
-   Fixed: Embed not rendering under Gatsby v5 / `gatsby-plugin-mdx` (`mdast-util-to-hast` checks `"children" in node`, so a key merely set to `undefined` still crashed)
-   Fixed: Add `web-share` to the iframe `allow` attribute

# 1.3.2

-   Fixed: Add iframe `allow` attribute back

# 1.3.1

-   Fixed: Update iframe `src`

# 1.3.0

-   Added: Use `/embed/` YouTube URLs
-   Fixed: YouTube URLs detection

# 1.2.0

-   Added: 16/9 aspect-ratio
-   Removed: `peerDependencies`

# 1.1.1

-   Fixed: Remove example folder from published package

# 1.1.0

-   Added: **Gatsby v4** compatibility

# 1.0.1

-   Updated: dependencies (fix `lodash` vulnerability)

# 1.0.0

-   Added: `gatsby-remark-youtube` initial commit
