'use strict';

const admin = require('firebase-admin');
const path = require('path');
const fs = require('fs');

const serviceAccountPath = path.join(__dirname, '../../firebase-service-account.json');

if (!admin.apps.length) {
  if (fs.existsSync(serviceAccountPath)) {
    admin.initializeApp({ credential: admin.credential.cert(require(serviceAccountPath)) });
  } else {
    // FCM push disabled until firebase-service-account.json is added
    // Download from: Firebase Console → Project Settings → Service Accounts → Generate New Private Key
  }
}

// null when not initialized — callers must check before using
module.exports = admin.apps.length ? admin : null;
