# Markdown viewer

A static React app that renders Markdown files in the browser. Nothing is uploaded.

## Run

```bash
npm install
npm run dev     # local server
npm run build   # production build in dist/
```

## Use

Choose or drag in a `.md` file, along with any local images it uses.

### The "Open files" button

It appears in the top bar once a document is open, and does two things:

- **Open another document:** pick a new `.md` file (with its images). It replaces the current one.
- **Add missing images:** pick only the image files. They are added to the current document.

Local images are matched by filename, so two images with the same name in different folders will clash.

## Features

GitHub Flavored Markdown, footnotes, syntax highlighting, math (KaTeX), Mermaid diagrams, GitHub alerts, emoji shortcodes, definition lists, and a black/white theme toggle.

## Deploy

Push to GitHub and import the repo in Vercel using the Vite preset.