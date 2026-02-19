#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const PACKAGE_JSON_PATH = path.join(__dirname, '..', 'package.json');
const ANDROID_BUILD_GRADLE = path.join(__dirname, '..', 'android', 'app', 'build.gradle');
const APP_JSON_PATH = path.join(__dirname, '..', 'app.json');
const BUILD_NUMBER_FILE = path.join(__dirname, '..', 'version.json');

class VersionManager {
  constructor() {
    this.packageJson = this.loadJson(PACKAGE_JSON_PATH, 'package.json');
    this.appJson = this.loadJson(APP_JSON_PATH, 'app.json');
    this.buildGradle = this.loadBuildGradle();
    this.buildNumber = this.loadBuildNumber();
  }

  loadJson(filePath, label) {
    try {
      return JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch (error) {
      console.error(`Error loading ${label}: ${error.message}`);
      process.exit(1);
    }
  }

  loadBuildGradle() {
    try {
      return fs.readFileSync(ANDROID_BUILD_GRADLE, 'utf8');
    } catch (error) {
      console.error(`Error loading build.gradle: ${error.message}`);
      process.exit(1);
    }
  }

  loadBuildNumber() {
    try {
      if (process.env.BUILD_NUMBER) {
        return parseInt(process.env.BUILD_NUMBER, 10);
      }

      const gitBased = this.getGitCommitCount();
      if (gitBased) {
        return gitBased;
      }

      if (fs.existsSync(BUILD_NUMBER_FILE)) {
        const versionData = JSON.parse(fs.readFileSync(BUILD_NUMBER_FILE, 'utf8'));
        return versionData.buildNumber || 1;
      }

      return 1;
    } catch {
      return 1;
    }
  }

  getGitCommitCount() {
    try {
      const {execSync} = require('child_process');
      const count = execSync('git rev-list --count HEAD', {encoding: 'utf8'}).trim();
      return parseInt(count, 10);
    } catch {
      return null;
    }
  }

  saveBuildNumber(buildNumber, versionName, versionCode) {
    const data = {
      buildNumber,
      lastUpdated: new Date().toISOString(),
      versionName,
      versionCode,
    };
    fs.writeFileSync(BUILD_NUMBER_FILE, JSON.stringify(data, null, 2) + '\n');
  }

  getCurrentVersion() {
    const codeMatch = this.buildGradle.match(/versionCode\s+(\d+)/);
    const code = codeMatch ? parseInt(codeMatch[1], 10) : 1;
    const name = this.appJson.version || this.packageJson.version || '1.0.0';

    return {code, name};
  }

  nextVersionName(type = 'patch') {
    const current = this.getCurrentVersion();
    const [majorRaw, minorRaw, patchRaw] = current.name.split('.');
    const major = parseInt(majorRaw || '1', 10);
    const minor = parseInt(minorRaw || '0', 10);
    const patch = parseInt(patchRaw || '0', 10);

    if (type === 'major') return `${major + 1}.0.0`;
    if (type === 'minor') return `${major}.${minor + 1}.0`;
    return `${major}.${minor}.${patch + 1}`;
  }

  updateVersion(type) {
    const current = this.getCurrentVersion();
    const newCode = current.code + 1;
    const newName = this.nextVersionName(type);

    const codePattern = /versionCode\s+\d+/;
    if (!codePattern.test(this.buildGradle)) {
      console.error('Error: versionCode not found in android/app/build.gradle');
      process.exit(1);
    }

    const updatedGradle = this.buildGradle.replace(codePattern, `versionCode ${newCode}`);
    fs.writeFileSync(ANDROID_BUILD_GRADLE, updatedGradle);

    this.packageJson.version = newName;
    fs.writeFileSync(PACKAGE_JSON_PATH, JSON.stringify(this.packageJson, null, 2) + '\n');

    this.appJson.version = newName;
    fs.writeFileSync(APP_JSON_PATH, JSON.stringify(this.appJson, null, 2) + '\n');

    const newBuild = process.env.BUILD_NUMBER ? parseInt(process.env.BUILD_NUMBER, 10) : (this.getGitCommitCount() || this.buildNumber + 1);
    this.saveBuildNumber(newBuild, newName, newCode);

    console.log(`Updated version to ${newName} (${newCode}), build ${newBuild}`);
  }

  info() {
    const current = this.getCurrentVersion();
    console.log(`Current version: ${current.name}`);
    console.log(`Current versionCode: ${current.code}`);
    console.log(`Current build number: ${this.buildNumber}`);
    console.log(`Next patch: ${this.nextVersionName('patch')}`);
    console.log(`Next minor: ${this.nextVersionName('minor')}`);
    console.log(`Next major: ${this.nextVersionName('major')}`);
    console.log(`Next versionCode: ${current.code + 1}`);
  }
}

const command = process.argv[2] || 'info';
const vm = new VersionManager();

if (command === 'patch') {
  vm.updateVersion('patch');
} else if (command === 'minor') {
  vm.updateVersion('minor');
} else if (command === 'major') {
  vm.updateVersion('major');
} else {
  vm.info();
}
