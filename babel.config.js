/** @type {import('react-native-worklets/plugin-oxc').PluginOptions} */
const workletsPluginOptions = {
  importForwarding: {
    moduleNames: [],
  },
};

module.exports = {
  overrides: [
    {
      exclude: /\/node_modules\//,
      presets: ['module:react-native-builder-bob/babel-preset'],
    },
    {
      include: /\/node_modules\//,
      presets: ['module:@react-native/babel-preset'],
    },
  ],
  plugins: [
    'babel-plugin-react-compiler',
    ['react-native-worklets/plugin-oxc/babel', workletsPluginOptions],
  ],
};
