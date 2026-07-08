const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// Watch all files in the monorepo
config.watchFolders = [workspaceRoot];

// Resolve packages from both the app's own node_modules and the hoisted root
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

// Map @ce/shared directly to its source so Metro resolves it without babel-plugin-module-resolver
config.resolver.extraNodeModules = {
  '@ce/shared': path.resolve(workspaceRoot, 'packages/shared/src'),
};

// Ignore temporary codegen folders on Windows to prevent ENOENT watch crashes
config.resolver.blockList = [
  /node_modules\/.*\/.*\.codegen-.*/,
];

module.exports = config;
