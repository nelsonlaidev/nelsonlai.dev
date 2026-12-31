<a href="https://nelsonlai.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/images/hero-dark.webp">
    <img alt="Nelson Lai · NL–01, a desktop instrument with a live display, rotary dial and three keys" src=".github/images/hero-light.webp" width="100%">
  </picture>
</a>

I built a dial into my portfolio. Turn it to browse my projects, then press the orange key to open one. Switch to the clock and the same dial takes you from Hong Kong to Tokyo, London and New York.

[Try it on nelsonlai.dev](https://nelsonlai.dev) · [Explore the instruments](#the-collection) · [Run locally](docs/development.md)

## Inside NL–01

![Loop showing the dial moving between projects, music and the Hong Kong clock](.github/images/preview.webp)

The enclosure is a Blender render. The screen is a canvas, and the controls are HTML. That separation lets me change the display on every frame while the aluminum, glass and shadows stay in a single image.

![Exploded view of the NL–01 display, dial and three keys above the enclosure](.github/images/assembly.webp)

| Part      | Where to look                                                                                                                                                                                                    |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Enclosure | [Rendered plates](packages/devices/src/images/devices/) ship with the site.                                                                                                                                      |
| Alignment | [Projected coordinates](packages/devices/src/projections/nl01.json) keep the screen and buttons aligned as the image scales.                                                                                     |
| Display   | [Canvas drawing](packages/devices/src/nl01/display.ts) turns project data, music and time into a live display.                                                                                                   |
| Controls  | [Rotary dial](packages/devices/src/rotary-dial.tsx) handles dragging and keyboard input. The [instrument](apps/web/src/routes/_main/-components/home/instrument.tsx) connects it to the selected mode and sound. |

## The collection

I named my design system [Detent](packages/ui/) after the little click you feel as a dial settles into place. On NL–01, each step selects one project or one city, whether you drag the dial or use the arrow keys.

[![Six instruments for the home page, blog, guestbook, dashboard, about page and desk](.github/images/collection.webp)](https://nelsonlai.dev/design)

Each page has its own way to explore. The blog uses cartridges, the guestbook has a message display, and the About page tells my story through miniature scenes.

| [Video covers](packages/mdx/README.md#video-covers)         | [Visitor pass](apps/web/src/features/account/visitor-pass.tsx)                    |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------- |
| ![Numbered tape on an article](.github/images/video.webp)   | ![Illustrated visitor pass with a sample serial number](.github/images/pass.webp) |
| **[Guestbook](apps/web/src/features/guestbook/)**           | **[Dashboard](apps/web/src/routes/_main/-components/dashboard/)**                 |
| ![Guestbook message display](.github/images/guestbook.webp) | ![Dashboard instrument showing activity](.github/images/dashboard.webp)           |

The animated preview, visitor pass and dashboard use sample data.

## Codebase

| Area                                                                                                                                                                                                                | Implementation                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| [Web](apps/web/)                                                                                                                                                                                                    | TanStack Start, React, TypeScript, TanStack Query and Paraglide                 |
| I named my design system [Detent](packages/ui/) after the little click you feel as a dial settles into place. On NL–01, each step selects one project or one city, whether you drag the dial or use the arrow keys. |
| [Devices](packages/devices/)                                                                                                                                                                                        | NL–01 through NL–12, device controls, artwork and projection data               |
| [Content](packages/mdx/)                                                                                                                                                                                            | MDX, syntax highlighting and [sharing cards](apps/web/README.md#sharing-images) |
| [API](packages/api/)                                                                                                                                                                                                | oRPC, [Better Auth](packages/auth/) and [React Email](packages/email/)          |
| [Storage](packages/db/)                                                                                                                                                                                             | PostgreSQL with Drizzle ORM and [Redis](packages/kv/)                           |
| [Tooling](packages/scripts/)                                                                                                                                                                                        | pnpm, Turborepo, Vite, Vitest and Playwright                                    |

## License and support

The website, server, UI library, and other first-party software in this repository are available under the [MIT License](LICENSE). [Browse the web source](apps/web/src/) or [review the third-party notices](NOTICE.md).

**Artwork and content have separate terms.** Replace my name, logo, instrument designs, 3D scenes, renders, photos and writing before publishing your own version. See the [asset and replacement guide](ASSETS.md) for paths and third-party exceptions.

[Nelson Lai](https://github.com/nelsonlaidev) · [Sponsor my work](https://github.com/sponsors/nelsonlaidev)

If you could add one instrument to the collection, what would it do? [Leave me a note in the guestbook](https://nelsonlai.dev/guestbook).
