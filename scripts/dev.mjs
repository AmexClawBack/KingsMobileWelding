import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import { serve } from './server.mjs'
let server, timer
function restart() {
  try {
    execFileSync(process.execPath, ['scripts/build.mjs'], { stdio: 'inherit' })
    if (server) server.close()
    server = serve(4173)
    console.log('Preview http://127.0.0.1:4173/')
  } catch {
    console.error('Fix the build and save again.')
  }
}
restart()
for (const path of ['src', 'public', 'scripts'])
  fs.watch(path, { recursive: true }, () => {
    clearTimeout(timer)
    timer = setTimeout(restart, 250)
  })
