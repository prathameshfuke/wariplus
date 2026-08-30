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
// ReactFabric/ReactSharedInternals at runtime).
//
// `resolver.extraNodeModules` does NOT fix this: it's only consulted when
// normal hierarchical node_modules resolution fails to find a module at
// all. Since root/node_modules/react DOES exist, normal resolution finds
// it first and extraNodeModules is never reached. We need to actually
// intercept these specific module IDs in resolveRequest, before Metro's
// default (hierarchical) resolution runs, and force them to this app's
// own nested copies regardless of which file is requiring them.
const forcedModules = {
  react: path.resolve(__dirname, 'node_modules/react'),
  'react/jsx-runtime': path.resolve(__dirname, 'node_modules/react/jsx-runtime'),
  'react/jsx-dev-runtime': path.resolve(__dirname, 'node_modules/react/jsx-dev-runtime'),
};

config.resolver.resolveRequest = (context, moduleName, platform) => {
  const forced = forcedModules[moduleName];
  if (forced) {
    return context.resolveRequest(context, forced, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
