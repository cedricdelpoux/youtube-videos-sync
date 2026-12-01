#! /usr/bin/env node

import("youtube-videos-sync").then(async ({generateToken}) => {
  await generateToken()

  console.log("")
  console.log("Enjoy `gatsby-source-youtube` plugin")

  process.exit()
})
