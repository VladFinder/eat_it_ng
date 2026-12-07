import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'space.eatit.app',
  appName: 'Homie',
  webDir: 'dist/eat_it_ng/browser',
  ios: {
    // iOS uses the web scanner and ships its web bundle with the native app.
    includePlugins: [],
    zoomEnabled: false,
  },
  plugins: {
    CapacitorUpdater: {
      autoUpdate: false,
      statsUrl: '',
      updateUrl: '',
      channelUrl: '',
      appReadyTimeout: 30000,
      responseTimeout: 20,
      autoDeleteFailed: true,
      autoDeletePrevious: true,
    },
  },
};

export default config;
