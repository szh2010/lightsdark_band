import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'

const revision = process.env.VERCEL_GIT_COMMIT_SHA

export default defineConfig({
  plugins: [
    react(),
    tsconfigPaths(),
    {
      name: 'deployment-revision',
      apply: 'build',
      transformIndexHtml() {
        if (!revision || !/^[a-f0-9]{40}$/i.test(revision)) return
        return [{ tag: 'meta', attrs: { name: 'git-revision', content: revision } }]
      },
    },
  ],
})
