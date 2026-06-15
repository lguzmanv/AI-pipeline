import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'
import path from 'path'
import fs from 'fs'

// Read the outputName from the active showcase config (same file main.tsx imports).
function readOutputName(): string {
  const mainPath = path.resolve(__dirname, 'src/main.tsx')
  const mainSrc = fs.readFileSync(mainPath, 'utf-8')
  const dirMatch = mainSrc.match(/from ['"]\.\.\/showcases\/([^/]+)\/config['"]/)
  const dir = dirMatch?.[1] ?? 'incident-response'
  const tsPath = path.resolve(__dirname, `showcases/${dir}/config.ts`)
  const tsxPath = path.resolve(__dirname, `showcases/${dir}/config.tsx`)
  const configPath = fs.existsSync(tsPath) ? tsPath : tsxPath
  const src = fs.readFileSync(configPath, 'utf-8')
  const match = src.match(/outputName:\s*['"]([^'"]+)['"]/)
  return match?.[1] ?? 'showcase'
}

const outputName = readOutputName()

// Plugin that renames index.html to the configured output name after build
function renameOutput(): import('vite').Plugin {
  return {
    name: 'rename-output',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist')
      const src = path.join(distDir, 'index.html')
      const dest = path.join(distDir, `${outputName}.html`)
      if (fs.existsSync(src)) {
        fs.renameSync(src, dest)
      }
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    viteSingleFile(),
    renameOutput(),
  ],
  resolve: {
    alias: {
      '@z/ds': path.resolve(__dirname, '../storybook/tokens'),
      '@z/wireframes': path.resolve(__dirname, '../storybook/stories/wireframes'),
    },
  },
  build: {
    target: 'esnext',
    assetsInlineLimit: Infinity,
    cssCodeSplit: false,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
})
