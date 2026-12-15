import admin from 'firebase-admin';
import fs from 'fs';
import path from 'path';

/**
 * Carga las credenciales de Firebase Admin de forma compatible tanto con
 * entornos locales (`firebase-credentials.json`) como con servidores en la nube
 * (Railway, Render, Docker) mediante variables de entorno.
 *
 * Orden de prioridad:
 * 1. `FIREBASE_SERVICE_ACCOUNT_JSON` (JSON plano o codificado en Base64)
 * 2. Variables individuales: `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
 * 3. Archivo local en `FIREBASE_CREDENTIALS_PATH` o `firebase-credentials.json` en la raíz
 */
function loadFirebaseServiceAccount(): admin.ServiceAccount {
  // 1. JSON completo o Base64 desde variable de entorno (recomendado en Railway)
  const rawJsonEnv = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (rawJsonEnv) {
    try {
      const jsonString = rawJsonEnv.startsWith('{')
        ? rawJsonEnv
        : Buffer.from(rawJsonEnv, 'base64').toString('utf8');
      const parsed = JSON.parse(jsonString);
      if (typeof parsed.private_key === 'string') {
        parsed.private_key = parsed.private_key.replace(/\\n/g, '\n');
      }
      console.log('🔑 Firebase: credenciales cargadas desde FIREBASE_SERVICE_ACCOUNT_JSON');
      return parsed;
    } catch (err) {
      throw new Error(
        `FIREBASE_SERVICE_ACCOUNT_JSON tiene un formato inválido (JSON o Base64): ${(err as Error).message}`
      );
    }
  }

  // 2. Variables individuales (alternativa en Railway / Docker)
  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (projectId && clientEmail && privateKey) {
    console.log('🔑 Firebase: credenciales cargadas desde variables individuales');
    return {
      projectId,
      clientEmail,
      privateKey,
    };
  }

  // 3. Archivo local (desarrollo local)
  const candidatePaths = [
    process.env.FIREBASE_CREDENTIALS_PATH,
    path.resolve(process.cwd(), 'firebase-credentials.json'),
    path.join(__dirname, '../../firebase-credentials.json'),
  ].filter((p): p is string => Boolean(p));

  for (const filePath of candidatePaths) {
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      console.log(`🔑 Firebase: credenciales cargadas desde archivo local (${path.basename(filePath)})`);
      return JSON.parse(content);
    }
  }

  throw new Error(
    'No se encontraron credenciales de Firebase. Configura FIREBASE_SERVICE_ACCOUNT_JSON ' +
      '(o FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY) en el servidor, ' +
      'o coloca firebase-credentials.json en la raíz del proyecto para desarrollo local.'
  );
}

const storageBucket = (
  process.env.FIREBASE_STORAGE_BUCKET || 'bioprode-7de8a.firebasestorage.app'
).trim();

// Inicializar Firebase Admin
if (!admin.apps.length) {
  const serviceAccount = loadFirebaseServiceAccount();
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    storageBucket,
  });
  console.log(`✅ Firebase Admin inicializado (bucket: ${storageBucket})`);
}

// Exportar el bucket de storage
export const bucket = admin.storage().bucket();

export default admin;
