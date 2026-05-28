import { readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const dir = dirname(fileURLToPath(import.meta.url))
const appPath = join(dir, '../src/App.jsx')
const uiPath = join(dir, 'ui-fragment.jsx')

let app = readFileSync(appPath, 'utf8')
const ui = readFileSync(uiPath, 'utf8')
app = app.replace('// PLACEHOLDER_UI\n', ui + '\n')
app = app.replace('// PLACEHOLDER_MODULES\n', '')
writeFileSync(appPath, app)
console.log('Spliced UI. App.jsx size:', app.length)
