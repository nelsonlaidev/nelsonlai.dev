import pandacss from '@pandacss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [pandacss(), react({ compiler: true })],
  build: { assetsInlineLimit: 0, reportCompressedSize: false },
})
