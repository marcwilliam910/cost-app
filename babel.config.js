module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", {jsxImportSource: "nativewind"}],
      "nativewind/babel",
    ],
    plugins: [
      // force ignore any auto-injected worklets plugin
      // no "react-native-worklets/plugin" here
      "react-native-reanimated/plugin",
    ],
    overrides: [
      {
        test: /expo-router[\/\\]entry\.js/,
        plugins: [], // override to strip any auto-injected plugins
      },
    ],
  };
};
