// Conserva el comando anterior y delega la composición 01C en el generador común.
const {execFileSync} = require('node:child_process')
const path = require('node:path')
execFileSync('python3', [path.join(__dirname, 'social.py'), ...process.argv.slice(2)], {stdio:'inherit'})
