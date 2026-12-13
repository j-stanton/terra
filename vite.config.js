import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  base: '/terra/',
  plugins: [vue()],
  build: {
    // Flags are loaded one at a time, so keep them as files rather than inlining.
    assetsInlineLimit: (file) => (file.includes('flag-icons') ? false : undefined)
  },
  server: {
    port: 3000
  }
})
