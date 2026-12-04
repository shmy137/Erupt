import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const vendorChunk = (name, test) => ({ name, test })

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  build: {
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            vendorChunk('react-vendor', /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler)[\\/]/),
            vendorChunk('gsap-vendor', /node_modules[\\/]gsap[\\/]/),
            vendorChunk('motion-vendor', /node_modules[\\/](framer-motion|motion|motion-dom|motion-utils)[\\/]/),
            vendorChunk('three-vendor', /node_modules[\\/]three[\\/]/),
          ],
        },
      },
    },
  },
})
