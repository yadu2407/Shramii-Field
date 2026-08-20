const fs = require('fs'); const path = require('path');
const android = path.join(process.cwd(), 'android', 'app', 'build', 'outputs', 'apk', 'release');
if (!fs.existsSync(android)) { console.log('Build the release APK first: ./gradlew assembleRelease'); process.exit(0); }
for (const file of fs.readdirSync(android).filter((x) => x.endsWith('.apk'))) { const p=path.join(android,file); console.log(`${file}: ${(fs.statSync(p).size/1024/1024).toFixed(2)} MB`); }
