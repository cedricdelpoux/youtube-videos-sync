import remarkParse from "remark-parse"
import {unified} from "unified"
import {describe, expect, it, vi} from "vitest"

import remarkYoutube, {
  consoleLogger,
  silentLogger,
  transformYoutubeLinks,
} from "../index.js"

describe("plugin", () => {
  it("transforms the tree it receives", async () => {
    const tree = unified()
      .use(remarkParse)
      .parse("[embed](https://youtu.be/abc)")

    await remarkYoutube()(tree)

    expect(tree.children[0].type).toBe("html")
  })

  it("exports the transform and the loggers", () => {
    expect(transformYoutubeLinks).toBeTypeOf("function")
    expect(silentLogger.info("x")).toBeUndefined()

    const log = vi.spyOn(console, "log").mockImplementation(() => {})

    consoleLogger.info("x")
    expect(log).toHaveBeenCalledWith("x")
    log.mockRestore()
  })
})
