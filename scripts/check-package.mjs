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
import {Button, ActionBar, BatchTagInput, DateRangeCase, Drawer, GroupedSelect, MediaPlayerCard, parseDateCase, Panel, ThemeProvider} from '@hugo-ui/react'
const design=parseDateCase(${JSON.stringify(JSON.parse(readFileSync(new URL('../registry/cases.json', import.meta.url), 'utf8'))[1])})
const date = React.createElement(DateRangeCase, {design,value:{from:'2026-12-01',to:'2026-12-03'},onChange:()=>{},now:new Date('2026-12-03T04:00:00Z')})
const actions = React.createElement(ActionBar,{primary:React.createElement(Button,{variant:'primary'},'确认')})
const select = React.createElement(GroupedSelect,{groups:[{id:'g',label:'常用',options:[{value:'a',label:'选项A'}]}],value:'a',onChange:()=>{}})
const batch = React.createElement(BatchTagInput,{tags:[],onTagsChange:()=>{}})
const media = React.createElement(MediaPlayerCard,{src:'/demo.webm',title:'演示'})
const ui = React.createElement(ThemeProvider, null, React.createElement(Panel,{title:'项目设置',footer:actions},date,select,batch,media), React.createElement(Drawer,{open:false,onOpenChange:()=>{},title:'详情'},null))
const html=renderToStaticMarkup(ui)
if(!html.includes('确认')||!html.includes('2026')||!html.includes('hui-panel')||!html.includes('hui-case-scope')||!html.includes('--case-radius:18px'))throw Error('组件与案例参数未正确渲染')
const css=readFileSync(new URL(import.meta.resolve('@hugo-ui/react/styles.css')),'utf8')
if(!css.includes('hui-button')||!css.includes('hui-case-scope'))throw Error('基础或案例样式入口缺失')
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
