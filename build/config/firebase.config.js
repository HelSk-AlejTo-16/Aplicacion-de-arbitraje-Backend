"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bucket = void 0;
const firebase_admin_1 = __importDefault(require("firebase-admin"));
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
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
function loadFirebaseServiceAccount() {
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
        }
        catch (err) {
            throw new Error(`FIREBASE_SERVICE_ACCOUNT_JSON tiene un formato inválido (JSON o Base64): ${err.message}`);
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
        path_1.default.resolve(process.cwd(), 'firebase-credentials.json'),
        path_1.default.join(__dirname, '../../firebase-credentials.json'),
    ].filter((p) => Boolean(p));
    for (const filePath of candidatePaths) {
        if (fs_1.default.existsSync(filePath)) {
            const content = fs_1.default.readFileSync(filePath, 'utf8');
            console.log(`🔑 Firebase: credenciales cargadas desde archivo local (${path_1.default.basename(filePath)})`);
            return JSON.parse(content);
        }
    }
    throw new Error('No se encontraron credenciales de Firebase. Configura FIREBASE_SERVICE_ACCOUNT_JSON ' +
        '(o FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY) en el servidor, ' +
        'o coloca firebase-credentials.json en la raíz del proyecto para desarrollo local.');
}
const storageBucket = (process.env.FIREBASE_STORAGE_BUCKET || 'bioprode-7de8a.firebasestorage.app').trim();
// Inicializar Firebase Admin
if (!firebase_admin_1.default.apps.length) {
    const serviceAccount = loadFirebaseServiceAccount();
    firebase_admin_1.default.initializeApp({
        credential: firebase_admin_1.default.credential.cert(serviceAccount),
        storageBucket,
    });
    console.log(`✅ Firebase Admin inicializado (bucket: ${storageBucket})`);
}
// Exportar el bucket de storage
exports.bucket = firebase_admin_1.default.storage().bucket();
exports.default = firebase_admin_1.default;
