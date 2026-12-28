const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, "../..");
const mobileNodeModules = path.resolve(projectRoot, "node_modules");

const config = getDefaultConfig(projectRoot);

// Watch shared workspace packages in the monorepo
config.watchFolders = [path.resolve(monorepoRoot, "packages/shared")];

// Resolve packages from apps/mobile/node_modules first (React 18 + RN 0.76), then monorepo root
config.resolver.nodeModulesPaths = [
  mobileNodeModules,
  path.resolve(monorepoRoot, "node_modules"),
];

// Force every package in the monorepo (including hoisted expo-* packages at
// root node_modules) to resolve the single React 18 + React Native 0.76 copies
// inside apps/mobile/node_modules, preventing duplicate-React hook crashes.
const pinnedOrigin = path.join(projectRoot, "index.js");
const defaultResolveRequest = config.resolver.resolveRequest;

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (
    moduleName === "react" ||
    moduleName.startsWith("react/") ||
    moduleName === "react-native" ||
    moduleName.startsWith("react-native/")
  ) {
    const pinnedContext = {
      ...context,
      originModulePath: pinnedOrigin,
    };
    if (defaultResolveRequest) {
      return defaultResolveRequest(pinnedContext, moduleName, platform);
    }
    return context.resolveRequest(pinnedContext, moduleName, platform);
  }

  if (defaultResolveRequest) {
    return defaultResolveRequest(context, moduleName, platform);
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
