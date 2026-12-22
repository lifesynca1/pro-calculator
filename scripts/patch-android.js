// Runs after `npx cap add android`. Adds camera permission (for Scan), sets version numbers,
// and (when KEYSTORE_PATH is set) wires up release signing.
const fs = require('fs');
const pkg = require('../package.json');

const manifestPath = 'android/app/src/main/AndroidManifest.xml';
let m = fs.readFileSync(manifestPath, 'utf8');
if (!m.includes('android.permission.CAMERA')) {
  m = m.replace('<application', '<uses-permission android:name="android.permission.CAMERA" />\n    <uses-feature android:name="android.hardware.camera" android:required="false" />\n\n    <application');
  fs.writeFileSync(manifestPath, m);
  console.log('Added CAMERA permission');
}


if (!m.includes('android:resizeableActivity')) {
  m = m.replace('<activity', '<activity android:resizeableActivity="true"');
  fs.writeFileSync(manifestPath, m);
  console.log('Enabled multi-window (split-screen)');
}

const gradlePath = 'android/app/build.gradle';
let g = fs.readFileSync(gradlePath, 'utf8');
const code = parseInt(process.env.GITHUB_RUN_NUMBER || '1', 10);
g = g.replace(/versionCode\s+\d+/, `versionCode ${code}`).replace(/versionName\s+"[^"]*"/, `versionName "${pkg.version}"`);

if (process.env.KEYSTORE_PATH) {
  const re = /buildTypes\s*\{\s*release\s*\{/;
  if (!re.test(g)) { console.error('Could not find buildTypes/release in build.gradle: signing not configured'); process.exit(1); }
  g = g.replace(re, `signingConfigs {
        release {
            storeFile file(System.getenv("KEYSTORE_PATH"))
            storePassword System.getenv("KEYSTORE_PASSWORD")
            keyAlias System.getenv("KEY_ALIAS")
            keyPassword System.getenv("KEY_PASSWORD")
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release`);
  console.log('Release signing configured');
}
fs.writeFileSync(gradlePath, g);
