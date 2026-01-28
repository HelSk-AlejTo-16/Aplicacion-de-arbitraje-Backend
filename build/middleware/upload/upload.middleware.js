"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadDocumentosArbitro = exports.uploadDocumentosEquipo = exports.uploadDocumentosOrganizador = exports.uploadDocumentosObservador = exports.uploadDocumentosEntrenador = exports.uploadDocumentosParticipante = void 0;
// middlewares/upload.middleware.ts
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
// Crear carpeta si no existe
const uploadDir = 'uploads/documentos/participantes';
if (!fs_1.default.existsSync(uploadDir)) {
    fs_1.default.mkdirSync(uploadDir, { recursive: true });
}
// Configuración de almacenamiento
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path_1.default.extname(file.originalname);
        cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
    }
});
// Filtro de archivos (solo PDF, JPG, PNG)
const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf/;
    const extname = allowedTypes.test(path_1.default.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
        cb(null, true);
    }
    else {
        cb(new Error('Solo se permiten archivos PDF, JPG, JPEG y PNG'));
    }
};
const upload = (0, multer_1.default)({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // Límite de 5MB
    fileFilter: fileFilter
});
// Configuración de multer para documentos de participantes
exports.uploadDocumentosParticipante = (0, multer_1.default)({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB máximo por archivo
    },
    fileFilter: fileFilter
}).fields([
    { name: 'foto', maxCount: 1 },
    { name: 'permiso_tutor', maxCount: 1 },
    { name: 'ine_tutor', maxCount: 1 },
    { name: 'acta_nacimiento', maxCount: 1 },
    { name: 'boleta_calificacion', maxCount: 1 },
    { name: 'RUA', maxCount: 1 },
    { name: 'ine', maxCount: 1 }
]);
exports.uploadDocumentosEntrenador = (0, multer_1.default)({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB máximo por archivo
    },
    fileFilter: fileFilter
}).fields([
    { name: 'foto', maxCount: 1 },
    // { name: 'documento_certificacion', maxCount: 1 },
]);
exports.uploadDocumentosObservador = (0, multer_1.default)({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    },
    fileFilter: fileFilter
}).fields([
    { name: 'foto', maxCount: 1 }
]);
exports.uploadDocumentosOrganizador = (0, multer_1.default)({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    },
    fileFilter: fileFilter
}).fields([
    { name: 'foto', maxCount: 1 }, // Foto de perfil
    { name: 'ine', maxCount: 1 } // INE del organizador
]);
exports.uploadDocumentosEquipo = (0, multer_1.default)({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    },
    fileFilter: fileFilter
}).single('logo_equipo');
exports.uploadDocumentosArbitro = (0, multer_1.default)({
    storage: multer_1.default.diskStorage({
        destination: (req, file, cb) => {
            cb(null, './uploads/temp');
        },
        filename: (req, file, cb) => {
            cb(null, `${Date.now()}-${file.originalname}`);
        }
    }),
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB
}).fields([
    { name: 'foto', maxCount: 1 },
    { name: 'documento_arbitro', maxCount: 1 }
]);
