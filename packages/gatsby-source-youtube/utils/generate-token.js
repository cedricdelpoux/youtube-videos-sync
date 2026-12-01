#! /usr/bin/env node

import("youtube-sync").then(async ({generateToken}) => {
  await generateToken()

  console.log("")
  console.log("Enjoy `gatsby-source-youtube` plugin")

  process.exit()
})
