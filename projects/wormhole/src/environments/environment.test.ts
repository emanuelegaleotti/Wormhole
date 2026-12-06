export const environment = {
  baseUrl: 'http://localhost:4200',
  remotes: {
    cast: 'http://localhost:3000/castEntry.js',
    weather: 'http://localhost:3300/weatherEntry.js',
    cityWeather: 'http://localhost:3600/cityWeatherEntry.js',
    timeline1953: 'http://localhost:3953/timeline1953Entry.js',
    timeline1986: 'http://localhost:3986/timeline1986Entry.js',
    timeline2019: 'http://localhost:4019/timeline2019Entry.js'
  },
  production: false,
  carbonIntensityUrl: 'https://api.carbonintensity.org.uk'
}
