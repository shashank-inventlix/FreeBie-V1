const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// Fix package export resolution issues for packages like expo-auth-session
if (config.resolver) {
  config.resolver.unstable_enablePackageExports = false;
}

module.exports = withNativeWind(config, { input: "./global.css" });
