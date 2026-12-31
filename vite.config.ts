import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig, loadEnv } from 'vite'
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // .env hanya mengekspos VITE_*; samakan dengan scripts/*.mjs yang menerima
  // CMS_URL || VITE_CMS_URL supaya build-time & runtime pakai CMS yang sama.
  const env = loadEnv(mode, process.cwd(), '')
  const cmsUrl = (env.VITE_CMS_URL || env.CMS_URL || '').replace(/\/+$/, '')
  return {
    define: {
      'import.meta.env.VITE_CMS_URL': JSON.stringify(cmsUrl),
    },
    plugins: [
      react(),
      tailwindcss(),
      babel({ presets: [reactCompilerPreset()] })
    ],
    server: {
      host: '0.0.0.0',
    },
    preview: {
      host: '0.0.0.0',
    },
  }
})
