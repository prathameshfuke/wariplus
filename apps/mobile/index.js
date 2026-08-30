// Custom entry point so the crypto polyfill required by react-native-ble-mesh
// (per its README: "Add this as the very first line in your app") loads
// before expo-router's own entry does anything else.
import 'react-native-get-random-values';
import 'expo-router/entry';
