import { mkdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

import { chromium } from 'playwright'
import sharp from 'sharp'
import { preview } from 'vite'

const images = new URL('../../../.github/images/', import.meta.url)
const webRoot = fileURLToPath(new URL('../../../apps/web/', import.meta.url))
const port = 4173
const siteUrl = `http://localhost:${port}`
const server = await preview({ root: webRoot, preview: { host: 'localhost', port, strictPort: true } })

try {
  await using browser = await chromium.launch()

  const emails = await Promise.all(
    ['comment', 'reply'].map(async (name) => {
      const email = await browser.newPage({ viewport: { width: 660, height: 480 }, deviceScaleFactor: 2 })
      const url = new URL(`/__readme/${name}.html`, siteUrl).href
      const html = await readFile(new URL(`../../../apps/web/out/${name}.html`, import.meta.url), 'utf-8')

      await email.route('**/*', async (route) => {
        if (new URL(route.request().url()).origin !== siteUrl) {
          throw new Error(`Unexpected external asset in ${name} preview`)
        }
        await route.continue()
      })
      await email.route(url, async (route) =>
        route.fulfill({ body: html.replaceAll('http://localhost:3000', siteUrl), contentType: 'text/html' }),
      )
      await email.goto(url)
      await email.getByRole('heading', { level: 1 }).waitFor()
      await email.evaluate(async () => {
        await document.fonts.ready
        await Promise.all(Array.from(document.images, async (image) => image.decode()))
      })

      return [`${name}-notification-email.png`, await email.screenshot({ fullPage: true })] as const
    }),
  )

  await mkdir(images, { recursive: true })

  await Promise.all(
    emails.map(async ([filename, png]) => {
      const image = sharp(png)
      const { width, height } = await image.metadata()
      if (!width || !height) throw new Error(`Missing image dimensions for ${filename}`)

      const mask = Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" rx="32"/></svg>`,
      )
      await image
        .composite([{ input: mask, blend: 'dest-in' }])
        .png()
        .toFile(fileURLToPath(new URL(filename, images)))
    }),
  )
} catch (error) {
  console.error(error)
  process.exitCode = 1
} finally {
  await server.close()
}
