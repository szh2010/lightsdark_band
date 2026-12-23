import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const commit = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
const sites = ['https://band.lightsdark.com', 'https://lightsdark-band.vercel.app']
const entries = (html) =>
  [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)].map((m) => m[1])

async function verify(site) {
  async function read(path, type) {
    const url = new URL(path, site)
    url.searchParams.set('verify', commit)
    const res = await fetch(url, { signal: AbortSignal.timeout(20000), cache: 'no-store' })
    assert.ok(res.ok, path + ' HTTP ' + res.status)
    assert.match(res.headers.get('content-type') || '', type, path + ' 响应类型错误')
    return res.text()
  }

  const html = await read('/', /text\/html/)
  const revision = html.match(/name="git-revision" content="([a-f0-9]{40})"/i)?.[1]
  const files = entries(html)
  assert.ok(
    files.some((f) => f.endsWith('.js')) && files.some((f) => f.endsWith('.css')),
    '首页缺少入口资源',
  )
  if (revision) {
    assert.equal(revision, commit, '线上版本还未切换到本次提交')
  } else {
    // Older Vercel projects may have system environment variables disabled.
    const local = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8')
    assert.deepEqual(files, entries(local), '线上入口与本地构建不符')
  }

  for (const file of files) await read(file, file.endsWith('.js') ? /javascript/ : /text\/css/)
  for (const path of ['/live', '/live/autumn', '/live/ocean', '/gallery', '/videos', '/about']) {
    const page = await read(path, /text\/html/)
    assert.deepEqual(entries(page), files, path + ' 未返回同一版官网')
  }
  for (const side of ['autumn', 'ocean']) {
    const stage = await read('/stages/' + side + '/index.html', /text\/html/)
    assert.ok(stage.includes('mountReplay('), side + ' 未返回独立回放页面')
  }
  await read('/stages/replay.js', /javascript/)
  await read('/fonts/stage.css', /text\/css/)
  JSON.parse(await read('/content/media.json', /application\/json/))
  console.log(
    site,
    revision ? '已核实提交 ' + revision : '入口文件匹配，页面未提供提交号',
    '页面和回放检查通过',
  )
}

await Promise.all(
  sites.map(async (site) => {
    try {
      await verify(site)
    } catch (error) {
      console.error(site, error.message, error.cause?.message || '')
      process.exitCode = 1
    }
  }),
)
