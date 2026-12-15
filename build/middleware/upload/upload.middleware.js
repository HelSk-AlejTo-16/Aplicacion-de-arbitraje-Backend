"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadDocumentosArbitro = exports.uploadDocumentosEquipo = exports.uploadDocumentosOrganizador = exports.uploadDocumentosObservador = exports.uploadDocumentosEntrenador = exports.uploadDocumentosParticipante = void 0;
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const ensureDir = (dirPath) => {
    if (!fs_1.default.existsSync(dirPath)) {
        fs_1.default.mkdirSync(dirPath, { recursive: true });
    }
    return dirPath;
};
const baseUploadsDir = process.env.UPLOAD_DIR
    ? path_1.default.resolve(process.env.UPLOAD_DIR)
    : path_1.default.resolve(process.cwd(), 'uploads');
const uploadDir = ensureDir(path_1.default.join(baseUploadsDir, 'documentos', 'participantes'));
const tempUploadDir = ensureDir(path_1.default.join(baseUploadsDir, 'temp'));
// Configuración de almacenamiento principal
const storage = multer_1.default.diskStorage({
    destination: (_req, _file, cb) => {
        cb(null, ensureDir(uploadDir));
    },
    filename: (_req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path_1.default.extname(file.originalname);
        cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
    },
});
// Filtro de archivos (solo PDF, JPG, PNG)
const fileFilter = (_req, file, cb) => {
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
// Configuración de multer para documentos de participantes
exports.uploadDocumentosParticipante = (0, multer_1.default)({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB máximo por archivo
    },
    fileFilter,
}).fields([
    { name: 'foto', maxCount: 1 },
    { name: 'permiso_tutor', maxCount: 1 },
    { name: 'ine_tutor', maxCount: 1 },
    { name: 'acta_nacimiento', maxCount: 1 },
    { name: 'boleta_calificacion', maxCount: 1 },
    { name: 'rua', maxCount: 1 },
    { name: 'ine', maxCount: 1 },
]);
const uploadEntrenadorFields = (0, multer_1.default)({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter,
}).fields([{ name: 'foto', maxCount: 1 }]);
const uploadDocumentosEntrenador = (req, res, next) => {
    uploadEntrenadorFields(req, res, (err) => {
        if (err) {
            console.error('❌ Error de Multer en Entrenador:', err);
            return res.status(400).json({ success: false, message: err.message });
        }
        next();
    });
};
exports.uploadDocumentosEntrenador = uploadDocumentosEntrenador;
exports.uploadDocumentosObservador = (0, multer_1.default)({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024,
    },
    fileFilter,
}).fields([{ name: 'foto', maxCount: 1 }]);
exports.uploadDocumentosOrganizador = (0, multer_1.default)({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024,
    },
    fileFilter,
}).fields([
    { name: 'foto', maxCount: 1 },
    { name: 'ine', maxCount: 1 },
]);
exports.uploadDocumentosEquipo = (0, multer_1.default)({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024,
    },
    fileFilter,
}).single('logo_equipo');
exports.uploadDocumentosArbitro = (0, multer_1.default)({
    storage: multer_1.default.diskStorage({
        destination: (_req, _file, cb) => {
            cb(null, ensureDir(tempUploadDir));
        },
        filename: (_req, file, cb) => {
            const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
            cb(null, `${Date.now()}-${safeName}`);
        },
    }),
    limits: { fileSize: 5 * 1024 * 1024 },
}).fields([
    { name: 'foto', maxCount: 1 },
    { name: 'documento_arbitro', maxCount: 1 },
]);
