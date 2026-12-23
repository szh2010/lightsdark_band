# 暗夜星空乐队官网 · Vercel 发布说明

正式站点为 [band.lightsdark.com](https://band.lightsdark.com/)，Vercel 默认地址为 [lightsdark-band.vercel.app](https://lightsdark-band.vercel.app/)。项目使用 [GitHub 仓库 szh2010/lightsdark_band](https://github.com/szh2010/lightsdark_band) 的 `main` 分支发布。

## Vercel 项目设置

沿用已绑定仓库的 Vercel 项目。在项目设置的 Git 页面检查仓库，在 Environments → Production 检查生产分支。仅在首次接入或迁移时才需要从 GitHub 导入项目。详见 [Vercel 的 GitHub 集成](https://vercel.com/docs/git/vercel-for-github) 和 [生产分支设置](https://vercel.com/docs/deployments/git#production-branch)。

| 配置项 | 值 |
| --- | --- |
| Git Repository | `szh2010/lightsdark_band` |
| Production Branch | `main` |
| Root Directory | 仓库根目录 `./` |
| Framework Preset | Vite |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| 环境变量 | 应用运行无需密钥、数据库或自定义变量 |

构建规则由根目录的 [vercel.json](vercel.json) 管理。保留 `package-lock.json` 与开发依赖，Vite 和 TypeScript 都在构建时使用。构建会读取 Vercel 提供的 [VERCEL_GIT_COMMIT_SHA](https://vercel.com/docs/environment-variables/system-environment-variables#vercel_git_commit_sha)，将公开提交号写入 HTML 的 `git-revision` 元数据。缺少该变量时站点仍可正常运行。

## 页面和资源

React Router 使用浏览器路径。根据 [Vercel 的 Vite 单页应用说明](https://vercel.com/docs/frameworks/frontend/vite#using-vite-to-make-spas)，配置将 `/live`、`/live/:side`、`/gallery`、`/videos` 和 `/about` 重写到 `/index.html`，保留地址栏里的原路径。新增页面时同步检查 [路由表](src/App.tsx) 和 [重写规则](vercel.json)。

- `/stages/autumn/index.html` 与 `/stages/ocean/index.html` 是独立的舞台回放。保留它们的文件名和目录结构。
- `/content/`、`/art/`、`/archive/`、`/fonts/`、`/media/` 和 `/assets/` 直接提供静态文件。缺失的资源应返回 404，避免首页 HTML 被当成音频、照片或 JSON。
- 现场照片、音频和视频均可留空，补充方法见 [README](README.md)。检查文件名大小写和发布权限。

## 每次发布

1. 在官网仓库运行 `git fetch origin main`、`git status -sb` 和 `git diff`，确认目标仓库、分支和待发布改动。若远端领先，先合并远端更新并解决冲突。
2. 新环境或锁文件变更后运行 `npm ci`。依次运行 `npm run check`、`npm run lint`、`npm run build`。在本地检查两个主题、专题直达和回放。
3. 暂存本次发布的源码、配置及公开素材，用 `git diff --cached --stat` 复核。提交后执行 `git push origin main`。Vercel 从 GitHub 构建，无需上传压缩包或 `dist`。
4. 用 `git rev-parse HEAD` 和 `git ls-remote origin refs/heads/main` 核对提交号。到 Vercel 的 Deployments 查看对应提交的 Production 构建，或在构建完成后运行 `npm run verify:live` 核对两个域名提供的版本。若版本仍旧，等待本次部署完成后再检验。
5. 打开 [国际文化节](https://band.lightsdark.com/live/autumn) 和 [新年音乐会](https://band.lightsdark.com/live/ocean)，刷新后检查歌名、舞台重现与票根。记录上线的提交链接和访问地址。

## 异常处理

- 推送被拒绝时，检查账号权限及远端提交。保留仓库历史，不强制覆盖。
- 推送后没有新部署时，检查 Git 集成、生产分支和提交者的项目访问权限。构建失败时从对应部署的 Build Logs 定位第一处错误。
- 需要恢复旧版时，可在 Vercel 回滚到上一条正常的生产部署。随后在 GitHub 上通过恢复提交同步源码，避免下一次发布重新引入问题。
