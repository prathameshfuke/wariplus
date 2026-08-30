'use strict';

/**
 * Local wrapper around react-native-ble-mesh's Expo config plugin.
 *
 * react-native-ble-mesh@2.1.3 ships its config plugin at
 * `src/expo/withBLEMesh.js`, but that subpath is NOT declared in the
 * package's `package.json` "exports" map (only ".", "./adapters",
 * "./crypto", "./utils", "./hooks" are). That means Expo's config-plugin
 * resolver cannot load it via the bare module specifier
 * ("react-native-ble-mesh" or "react-native-ble-mesh/src/expo/withBLEMesh")
 * the way app.json plugin entries normally work — Node's package-exports
 * enforcement rejects the subpath.
 *
 * Node's exports enforcement only applies to bare package specifiers, not
 * to real filesystem paths, so this wrapper resolves the package's main
 * entry (which IS exported) and walks up to the package directory to reach
 * the plugin file directly, bypassing the missing subpath export.
 *
 * If a future version of react-native-ble-mesh adds a "./plugin" export
 * (or ships a root-level app.plugin.js, the standard Expo convention),
 * switch app.json back to referencing "react-native-ble-mesh" directly
 * and delete this file.
 */

const path = require('path');

const packageMainPath = require.resolve('react-native-ble-mesh');
// packageMainPath resolves to <packageDir>/src/index.js — walk up two
// directories to get back to the package root.
const packageDir = path.dirname(path.dirname(packageMainPath));
const pluginPath = path.join(packageDir, 'src', 'expo', 'withBLEMesh.js');

module.exports = require(pluginPath);
