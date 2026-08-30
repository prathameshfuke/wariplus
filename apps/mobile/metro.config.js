// Learn more: https://docs.expo.dev/guides/monorepos/
const path = require('path');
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

// BUT: react-native itself is hoisted to the monorepo ROOT node_modules
// (shared across workspaces), and the root also has its own `react` (a
// different, older version — apps/dashboard's Next.js copy). Node's
// standard resolution from inside root/node_modules/react-native's own
// files walks up to root/node_modules/react first, NOT this app's nested
// react-native/node_modules/react, causing two incompatible React copies
// to load at once (symptom: `Cannot read property 'S' of undefined` in
// ReactFabric/ReactSharedInternals at runtime). Force every `react`/
// `react-dom` import Metro bundles for this app to resolve to this app's
// own nested copy specifically, regardless of where the requiring file
// physically lives.
config.resolver.extraNodeModules = {
  ...config.resolver.extraNodeModules,
  react: path.resolve(__dirname, 'node_modules/react'),
};

module.exports = config;
