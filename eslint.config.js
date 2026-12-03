import js from "@eslint/js"
import globals from "globals"

export default [
  {
    ignores: [
      ".claude/**",
      "**/coverage/**",
      "**/types/**",
      "**/node_modules/**",
      "**/examples/*/.cache/**",
      "**/examples/*/public/**",
      "**/examples/*/.next/**",
      "**/examples/*/dist/**",
      "**/examples/*/.astro/**",
    ],
  },
  js.configs.recommended,
  {
    languageOptions: {
      sourceType: "commonjs",
      globals: globals.node,
    },
  },
  {
    files: [
      "packages/youtube-videos-sync/**/*.js",
      "packages/astro-loader-youtube/**/*.js",
      "packages/next-youtube/**/*.js",
      "packages/remark-youtube-embed/**/*.js",
    ],
    languageOptions: {
      sourceType: "module",
    },
  },
  {
    files: [
      "packages/gatsby-*/test/**/*.js",
      "packages/gatsby-*/vitest.config.mjs",
    ],
    languageOptions: {
      sourceType: "module",
    },
  },
  {
    files: ["packages/*/examples/**/*.{js,jsx,mjs}"],
    languageOptions: {
      sourceType: "module",
      parserOptions: {ecmaFeatures: {jsx: true}},
      globals: {...globals.node, ...globals.browser},
    },
    rules: {
      "no-unused-vars": ["error", {varsIgnorePattern: "^React$"}],
    },
  },
]
