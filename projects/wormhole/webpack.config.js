const ModuleFederationPlugin = require('webpack/lib/container/ModuleFederationPlugin')
const mf = require('@angular-architects/module-federation/webpack')
const path = require('path')
const share = mf.share

// In production the remotes are served by the host itself under REMOTES_BASE (e.g. /remotes)
const remoteUrl = (dir, port, entry) =>
  process.env.WORMHOLE_REMOTES_BASE
    ? `${process.env.WORMHOLE_REMOTES_BASE}/${dir}/${entry}`
    : `http://localhost:${port}/${entry}`

const sharedMappings = new mf.SharedMappings()
sharedMappings.register(
  path.join(__dirname, '../../tsconfig.json'),
  [/* mapped paths to share */])

module.exports = {
  output: {
    uniqueName: 'wormhole',
    publicPath: 'auto',
    scriptType: 'text/javascript'
  },
  optimization: {
    runtimeChunk: false
  },
  resolve: {
    alias: {
      ...sharedMappings.getAliases()
    }
  },
  experiments: {
    outputModule: true
  },
  plugins: [
    new ModuleFederationPlugin({
      remotes: {
        cast: `cast@${remoteUrl('cast', 3000, 'castEntry.js')}`,
        weather: `weather@${remoteUrl('weather', 3300, 'weatherEntry.js')}`,
        cityWeather: `cityWeather@${remoteUrl('city-weather', 3600, 'cityWeatherEntry.js')}`,
        timeline1953: `timeline1953@${remoteUrl('timeline-1953', 3953, 'timeline1953Entry.js')}`,
        timeline1986: `timeline1986@${remoteUrl('timeline-1986', 3986, 'timeline1986Entry.js')}`,
        timeline2019: `timeline2019@${remoteUrl('timeline-2019', 4019, 'timeline2019Entry.js')}`
      },
      shared: share({
        '@angular/core': { singleton: true, strictVersion: true, requiredVersion: 'auto' },
        '@angular/common': { singleton: true, strictVersion: true, requiredVersion: 'auto' },
        '@angular/common/http': { singleton: true, strictVersion: true, requiredVersion: 'auto' },
        '@angular/router': { singleton: true, strictVersion: true, requiredVersion: 'auto' },
        '@jsverse/transloco': { singleton: true, strictVersion: true, requiredVersion: 'auto' },
        ...sharedMappings.getDescriptors()
      })

    }),
    sharedMappings.getPlugin()
  ]
}
