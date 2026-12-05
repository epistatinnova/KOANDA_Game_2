const config = {
  appId: 'com.koanda.ultimatepuzzle',
  appName: 'KOANDA Ultimate Puzzle',
  webDir: 'dist',
  bundledWebRuntime: false,
  android: {
    allowMixedContent: false,
    backgroundColor: '#F7F8FC',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 1200,
      backgroundColor: '#F7F8FC',
      showSpinner: false,
    },
  },
};

export default config;
