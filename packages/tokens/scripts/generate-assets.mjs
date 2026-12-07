import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { buildAllThemesCss, themePacks } from '../dist/index.js'

const distDir = fileURLToPath(new URL('../dist', import.meta.url))
mkdirSync(distDir, { recursive: true })
writeFileSync(`${distDir}/themes.css`, buildAllThemesCss(), 'utf8')
writeFileSync(`${distDir}/themes.json`, JSON.stringify(themePacks, null, 2) + '\n', 'utf8')

const registryPath = fileURLToPath(new URL('../../../registry/themes.json', import.meta.url))
writeFileSync(registryPath, JSON.stringify(themePacks, null, 2) + '\n', 'utf8')
