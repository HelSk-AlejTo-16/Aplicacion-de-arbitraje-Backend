import admin from 'firebase-admin';
import path from 'path';

// Cargar credenciales
const serviceAccountPath = path.join(__dirname, '../../firebase-credentials.json');
const serviceAccount = require(serviceAccountPath);

// Inicializar Firebase Admin
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || 'bioprode-7de8a.firebasestorage.app '
  });
  console.log('✅ Firebase Admin inicializado');
}

// Exportar el bucket de storage
export const bucket = admin.storage().bucket();

export default admin;