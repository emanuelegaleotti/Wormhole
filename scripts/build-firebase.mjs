// Builds the host and the six micro frontends in production and assembles
// dist/firebase: the host at the root, each remote under /remotes/<name>/.
import { execSync } from 'node:child_process'
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'

const host = { project: 'Wormhole', out: 'dist/wormhole' }
const remotes = [
  { project: 'cast', out: 'dist/cast', dir: 'cast' },
  { project: 'weather', out: 'dist/weather', dir: 'weather' },
  { project: 'cityWeather', out: 'dist/city-weather', dir: 'city-weather' },
  { project: 'timeline-1953', out: 'dist/timeline-1953', dir: 'timeline-1953' },
  { project: 'timeline-1986', out: 'dist/timeline-1986', dir: 'timeline-1986' },
  { project: 'timeline-2019', out: 'dist/timeline-2019', dir: 'timeline-2019' }
]

// The OpenWeather key is injected at build time instead of being committed
const apiKey = process.env.OPENWEATHER_API_KEY
if (!apiKey) {
  throw new Error('Set OPENWEATHER_API_KEY before building (used by the weather micro frontends)')
}
const keyedEnvs = [
  'projects/weather/src/environments/environment.prod.ts',
  'projects/city-weather/src/environments/environment.prod.ts'
]
const originals = keyedEnvs.map((file) => readFileSync(file, 'utf8'))

try {
  keyedEnvs.forEach((file, i) =>
    writeFileSync(file, originals[i].replace("API_key: ''", `API_key: ${JSON.stringify(apiKey)}`)))
  // The host and the remotes import lorentz-event-bus from dist/, so build it first
  execSync('npx ng build lorentz-event-bus', { stdio: 'inherit' })
  for (const { project } of [host, ...remotes]) {
    execSync(`npx ng build ${project} --configuration production --extract-licenses=false`, { stdio: 'inherit' })
  }
} finally {
  keyedEnvs.forEach((file, i) => writeFileSync(file, originals[i]))
}

rmSync('dist/firebase', { recursive: true, force: true })
cpSync(host.out, 'dist/firebase', { recursive: true })
for (const { out, dir } of remotes) {
  mkdirSync(`dist/firebase/remotes/${dir}`, { recursive: true })
  cpSync(out, `dist/firebase/remotes/${dir}`, { recursive: true })
}
console.log('Ready to deploy: dist/firebase')
