import {readdir, readFile, writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {zipSync} from 'fflate'

const files = {}
async function collect(path) {
  for (const item of await readdir(path, {withFileTypes: true})) {
    const name = join(path, item.name)
    if (item.isDirectory()) await collect(name)
    if (item.isFile()) files['bmw-m4/'+name] = await readFile(name)
  }
}
for (const directory of ['public', 'scripts', 'src']) await collect(directory)
for (const file of ['.gitignore', 'README.md', 'index.html', 'package.json', 'package-lock.json', 'tsconfig.json', 'vite.config.ts']) {
  files['bmw-m4/'+file] = await readFile(file)
}
await writeFile('dist/bmw-m4-projeto.zip', zipSync(files, {level: 6}))
