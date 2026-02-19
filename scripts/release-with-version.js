#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const {spawnSync} = require('child_process');

const root = path.join(__dirname, '..');
const filesToTrack = [
  path.join(root, 'package.json'),
  path.join(root, 'app.json'),
  path.join(root, 'version.json'),
  path.join(root, 'android', 'app', 'build.gradle'),
];

function readSnapshots() {
  const snapshots = {};
  for (const file of filesToTrack) {
    snapshots[file] = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  }
  return snapshots;
}

function restoreSnapshots(snapshots) {
  for (const [file, content] of Object.entries(snapshots)) {
    if (content === null) {
      if (fs.existsSync(file)) fs.unlinkSync(file);
      continue;
    }
    fs.writeFileSync(file, content);
  }
}

const gradleTask = process.argv[2];
if (!gradleTask) {
  console.error('Usage: node scripts/release-with-version.js <assembleRelease|bundleRelease>');
  process.exit(1);
}

const before = readSnapshots();

const bump = spawnSync(process.execPath, [path.join(root, 'scripts', 'version-manager.js'), 'patch'], {
  cwd: root,
  stdio: 'inherit',
});

if (bump.status !== 0) {
  console.error('Version bump failed.');
  process.exit(bump.status || 1);
}

const build = process.platform === 'win32'
  ? spawnSync('cmd.exe', ['/c', 'gradlew.bat', gradleTask], {
      cwd: path.join(root, 'android'),
      stdio: 'inherit',
    })
  : spawnSync('./gradlew', [gradleTask], {
      cwd: path.join(root, 'android'),
      stdio: 'inherit',
    });

if (build.status !== 0) {
  console.error('Build failed, restoring version files...');
  restoreSnapshots(before);
  process.exit(build.status || 1);
}

console.log('Build succeeded. Version changes kept.');
