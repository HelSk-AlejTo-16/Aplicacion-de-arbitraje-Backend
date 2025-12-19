"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.bucket = void 0;
const firebase_admin_1 = __importDefault(require("firebase-admin"));
const path_1 = __importDefault(require("path"));
// Cargar credenciales
const serviceAccountPath = path_1.default.join(__dirname, '../../firebase-credentials.json');
const serviceAccount = require(serviceAccountPath);
// Inicializar Firebase Admin
if (!firebase_admin_1.default.apps.length) {
    firebase_admin_1.default.initializeApp({
        credential: firebase_admin_1.default.credential.cert(serviceAccount),
        storageBucket: process.env.FIREBASE_STORAGE_BUCKET || 'bioprode-7de8a.firebasestorage.app '
    });
    console.log('✅ Firebase Admin inicializado');
}
// Exportar el bucket de storage
exports.bucket = firebase_admin_1.default.storage().bucket();
exports.default = firebase_admin_1.default;
