// Firebase is initialised via google-services.json (Android) / GoogleService-Info.plist (iOS).
// Place google-services.json in android/app/ before building.
// No JS config needed — @react-native-firebase reads from native files automatically.

import auth from '@react-native-firebase/auth';
import messaging from '@react-native-firebase/messaging';

export { auth, messaging };
