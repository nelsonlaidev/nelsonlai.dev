# Artwork and content

Copyright © 2026 Nelson Lai. All rights reserved in the original artwork, designs and editorial content identified below, subject to [prior permissions and third-party rights](NOTICE.md).

The [software license](LICENSE) covers the program. It does not grant a new license to republish my separate creative work, use my identity or imply endorsement. Viewing the portfolio, receiving a copy of the code and obtaining permission to redistribute separate artwork are different things. For permission to reuse reserved material, contact [Nelson Lai](mailto:me@nelsonlai.dev).

These boundaries preserve rights under the MIT License, earlier grants, third-party licenses, and applicable law. A file can contain both code and artwork. The MIT License covers the first-party logic that positions, animates, or displays a design.

## Replacement map

Paths are relative to the repository root. The table identifies material within each path, not a blanket exception for every file in a directory.

| Material                           | Locations                                                                                                                                                              | For an independent site                                                                                                                                                                                                           |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identity                           | `packages/ui/src/mark.svg`, favicons, touch and manifest icons in `packages/seo/icons/`, `site.webmanifest`, `images/avatar.png`, `images/email/nl.png`                | Use `mark.svg` as the single source of truth for all logo exports. Update `apps/web/src/lib/site.ts` and the social image. Preserve legal attribution.                                                                            |
| Runtime artwork                    | `apps/web/public/video-tape-blank.webp`, `apps/web/src/features/og/home.webp`, `packages/devices/src/{images,nl11,nl12}/`                                              | Replace all day, night, pressed and compact plates, thumbnails, project images, mail illustrations and share cards. Regenerate matching coordinates.                                                                              |
| Visual identity inside a component | Original artwork in the NL–07 visitor pass, inline marks and the decorative graphics in the README renderer                                                            | Replace the artwork. Reuse the component logic and interaction code under the software license.                                                                                                                                   |
| Editorial content                  | `apps/web/content/` in every language, original prose in `apps/web/messages/`, photos and original media under `apps/web/public/images/` and `apps/web/public/videos/` | Write your own articles, captions, biography, project copy and translations. Replace personal details and media. Functional labels, message bindings, schemas, MDX components and software examples remain code where applicable. |
| Documentation and demos            | `.github/images/`, `apps/storybook/stories/public/`                                                                                                                    | Capture your own README images, comparisons and catalog artwork. Check fixtures for personal data.                                                                                                                                |

The [device projections](packages/devices/src/projections/) and the project model and specimen JSON files are part of the implementation and share its MIT License. If you replace the geometry, update the hit areas and check keyboard and touch interaction.

## Release decisions

- Keep the exported device plates and their interaction data together. Preserve earlier permissions on previously distributed work. Check each new use in a website, source archive, README or film separately.
- The Uses page pairs the NL–06 desk with product images and app icons from `apps/web/public/images/uses/`. Article link cards use site icons from `apps/web/public/images/website-icons/`. These third-party materials identify the linked products and sites. Their owners retain their rights. The software license does not cover these images, and their appearance does not imply endorsement. Check the terms for each intended use before redistribution.
- Nelson Lai recorded the [MDX tutorial video](apps/web/public/videos/blog/how-to-build-a-blog-with-nextjs-and-mdx/demo.mp4). The recording falls under the editorial content terms above. Third-party material shown in the recording retains its own terms.
- The eight [website screenshots](apps/web/public/images/blog/top-8-attractive-web-design-websites/) illustrate the accompanying design review. Keep each capture with its commentary and source link. Check permissions separately before redistributing the files or using screenshots, product images or brand icons in promotional material. A link to a product or its publisher can replace an image.
- The email preview uses fictional conversations. The pixel masks in `alex.png` and `mira.png` match sprites 2 and 0 in the [visitor artwork](packages/api/src/schema/avatar.ts), respectively. Use synthetic profiles for captures of comments, the guestbook and admin screens. Inspect the final pixels for personal data.
- The [home instrument](packages/devices/src/nl01/sound.ts) synthesizes sound with Web Audio. Keep its code with the software. Exclude provider recordings, cover art and cached account data from downloads and publicity unless separately cleared.

Keep the copyright and permission notices in the [MIT License](LICENSE) with copies or substantial portions of the software. Retain the applicable [third-party notices](NOTICE.md).
