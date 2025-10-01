module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    'react-native-reanimated/plugin',
    ['module:react-native-dotenv', {
      moduleName: '@env',
      path: '.env',
      allowUndefined: false,
      blocklist: null,
      allowlist: null,
      safe: false,
      verbose: false
    }]
  ],
  env: {
    production: {
      plugins: ['transform-remove-console']
    }
  }
};
