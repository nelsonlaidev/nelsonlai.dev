# @nelsonlaidev/mdx

This package provides the MDX plugins that generate heading IDs, build tables of contents, and highlight code in the site's content.

## Follow a post through the pipeline

Start with the [plugin list](src/index.ts). Inspect [remark](src/remark/) for Markdown transforms and [rehype](src/rehype/) for HTML transforms. Keep heading links and table-of-contents entries in sync, including repeated headings.

The web app owns [interactive components](../../apps/web/src/components/mdx/).

## Video covers

Place the video in `apps/web/public/videos/` and include a title and tape number in the post.

```mdx
<Video src='/videos/demo.mp4' title='React + Vite' number={2} />
```

Use `shortTitle` to shorten the tape label or `artwork` to supply a custom cover. Serve video files from the site's own origin. The build reads local file durations. For a same-origin URL without a local file, set `duration` in seconds.

For silent clips, add `silent` and provide a text alternative in `description`. Use `native` for browser controls. See the [Video component](../../apps/web/src/components/mdx/video.tsx) for all options.
