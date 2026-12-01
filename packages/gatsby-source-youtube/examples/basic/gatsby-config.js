module.exports = {
  plugins: [
    {
      resolve: require.resolve(`../..`),
      options: {
        debug: true,
      },
    },
    "gatsby-transformer-sharp",
    "gatsby-plugin-sharp",
    "gatsby-plugin-image",
  ],
}
