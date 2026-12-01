const {createFileNode} = require("gatsby-source-filesystem/create-file-node")

exports.handleCover = async ({cover, createNode, createNodeId, reporter}) => {
  if (!cover) {
    return null
  }

  try {
    const fileNode = await createFileNode(cover, createNodeId, {})

    await createNode(fileNode, {name: "gatsby-source-filesystem"})

    return fileNode.id
  } catch (e) {
    reporter.warn(`source-youtube: ${e}`)

    return null
  }
}
