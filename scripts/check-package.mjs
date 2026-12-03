import { mkdirSync, writeFileSync, readFileSync, copyFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const fixture = fileURLToPath(new URL('../.local/package-consumer', import.meta.url))
const version = JSON.parse(
  readFileSync(new URL('../packages/react/package.json', import.meta.url), 'utf8'),
).version
const source = fileURLToPath(
  new URL(`../.local/packs/hugo-ui-react-${version}.tgz`, import.meta.url),
)
const digest = createHash('sha256').update(readFileSync(source)).digest('hex').slice(0, 16)
const filename = `hugo-ui-react-${version}-${digest}.tgz`
copyFileSync(source, fileURLToPath(new URL(`../.local/packs/${filename}`, import.meta.url)))
mkdirSync(fixture, { recursive: true })
writeFileSync(
  `${fixture}/package.json`,
  JSON.stringify(
    {
      name: 'hugo-ui-package-check',
      private: true,
      type: 'module',
      dependencies: {
        '@hugo-ui/react': `file:../packs/${filename}`,
        react: '19.3.1',
        'react-dom': '19.3.1',
      },
    },
    null,
    2,
  ) + '\n',
)
writeFileSync(
  `${fixture}/check.mjs`,
  `import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {readFileSync} from 'node:fs'
import {Button, ActionBar, DateRangePanel, ThemeProvider} from '@hugo-ui/react'
const date = React.createElement(DateRangePanel, {value:{from:'2026-12-01',to:'2026-12-03'},onChange:()=>{},now:new Date('2026-12-03T04:00:00Z')})
const ui = React.createElement(ThemeProvider, null, React.createElement(ActionBar,{primary:React.createElement(Button,{variant:'primary'},'确认')},date))
const html=renderToStaticMarkup(ui)
if(!html.includes('确认')||!html.includes('2026'))throw Error('组件未正确渲染')
const css=readFileSync(new URL(import.meta.resolve('@hugo-ui/react/styles.css')),'utf8')
if(!css.includes('hui-button'))throw Error('样式入口缺失')
console.log('独立安装包：入口、依赖、React服务端渲染与样式入口通过')
`,
)
const install = spawnSync(
  process.execPath,
  [
    process.env.npm_execpath,
    'install',
    '--prefix',
    fixture,
    '--workspaces=false',
    '--no-fund',
    '--no-audit',
  ],
  { stdio: 'inherit' },
)
if (install.status !== 0) process.exit(install.status ?? 1)
const check = spawnSync(process.execPath, [`${fixture}/check.mjs`], {
  cwd: fixture,
  stdio: 'inherit',
})
process.exit(check.status ?? 1)
