module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", {jsxImportSource: "nativewind"}],
      "nativewind/babel", // ✅ stays in presets for v4
    ],
    plugins: [
      "react-native-reanimated/plugin", // ✅ must be last
    ],
  };
};
