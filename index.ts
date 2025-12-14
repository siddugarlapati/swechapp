import { registerRootComponent } from 'expo';

import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
if (typeof window !== 'undefined') {
    const originalWarn = console.error;
    console.error = (...args) => {
        if (args[0] && typeof args[0] === 'string' && (
            args[0].includes('Unknown event handler property') ||
            args[0].includes('Warning: Unknown event handler property')
        )) {
            return;
        }
        originalWarn(...args);
    };
}

registerRootComponent(App);
