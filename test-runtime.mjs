import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'

const readyPattern = /VITE v8\.2\.1\s+ready/
const adapterErrorPattern = /\[crossws] Using Node\.js adapter in an incompatible environment\./

async function runVite(args) {
  const child = spawn('bunx', args, {
    cwd: import.meta.dirname,
    env: { ...process.env, NO_COLOR: '1' },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  let output = ''

  return await new Promise((resolve, reject) => {
    const timeout = setTimeout(() => finish(new Error(`Timed out:\n${output}`)), 10_000)

    function finish(error, status) {
      clearTimeout(timeout)
      child.kill('SIGTERM')
      if (error)
        reject(error)
      else
        resolve({ status, output })
    }

    function inspect(chunk) {
      output += chunk
      if (readyPattern.test(output))
        finish(undefined, 'ready')
      else if (adapterErrorPattern.test(output))
        finish(undefined, 'adapter-error')
    }

    child.stdout.on('data', inspect)
    child.stderr.on('data', inspect)
    child.once('error', finish)
    child.once('exit', (code) => {
      if (!readyPattern.test(output) && !adapterErrorPattern.test(output))
        finish(new Error(`Vite exited with ${code}:\n${output}`))
    })
  })
}

const common = ['vite', '--host', '127.0.0.1', '--port', '4173', '--strictPort']
const node = await runVite(common)
const bun = await runVite(['--bun', ...common])

assert.equal(node.status, 'ready')
assert.match(node.output, /\[repro] Vite host runtime: node /)
assert.equal(bun.status, 'adapter-error')
assert.match(bun.output, /\[repro] Vite host runtime: bun 1\.3\.14/)

console.log('PASS node-hosted Vite starts')
console.log('PASS Bun-hosted Vite reproduces the CrossWS adapter failure')
