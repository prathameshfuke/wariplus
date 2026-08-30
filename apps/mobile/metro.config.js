// Learn more: https://docs.expo.dev/guides/monorepos/
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// As of Expo SDK 52+, `expo/metro-config` auto-detects the npm/yarn/pnpm
// workspace root and configures Metro for monorepos (watchFolders,
// resolver.nodeModulesPaths, etc.) automatically — manually setting those
// fields is no longer recommended and can actually break resolution.
// See: https://docs.expo.dev/guides/monorepos/
//
// This lets Metro resolve the workspace packages this app imports from
// outside apps/mobile/node_modules: @wariplus/design-tokens, @wariplus/i18n,
// @wariplus/shared-types, @wariplus/event-contracts.

module.exports = config;
