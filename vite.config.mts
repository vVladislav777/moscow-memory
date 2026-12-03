import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    rolldownOptions: {
      onLog(level, log, handler) {
        // Client-component markers are harmless in this browser-only build.
        if (log.code === 'MODULE_LEVEL_DIRECTIVE' && log.id?.includes('framer-motion')) return
        handler(level, log)
      },
    },
  },
})
