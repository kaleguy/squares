// What the help page says it is. The number comes from package.json, so
// there is one place to change it, and the build stamps the day it was
// made: the web app has no build number the way the iOS one does, and a
// date says as much about which copy somebody is looking at.
const pkg = require('../package.json')

module.exports = {
  NODE_ENV: '"production"',
  VERSION: JSON.stringify(pkg.version),
  BUILT: JSON.stringify(new Date().toISOString().slice(0, 10))
}
