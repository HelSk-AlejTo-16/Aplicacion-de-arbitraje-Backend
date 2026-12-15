import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Request, Response, NextFunction } from 'express';

const ensureDir = (dirPath: string): string => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  return dirPath;
};

const baseUploadsDir = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.resolve(process.cwd(), 'uploads');

const uploadDir = ensureDir(
  path.join(baseUploadsDir, 'documentos', 'participantes')
);
const tempUploadDir = ensureDir(path.join(baseUploadsDir, 'temp'));

// Configuración de almacenamiento principal
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, ensureDir(uploadDir));
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

// Filtro de archivos (solo PDF, JPG, PNG)
const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  const allowedTypes = /jpeg|jpg|png|pdf/;
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase()
  );
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Solo se permiten archivos PDF, JPG, JPEG y PNG'));
  }
};

// Configuración de multer para documentos de participantes
export const uploadDocumentosParticipante = multer({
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

const uploadEntrenadorFields = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter,
}).fields([{ name: 'foto', maxCount: 1 }]);

export const uploadDocumentosEntrenador = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  uploadEntrenadorFields(req, res, (err: any) => {
    if (err) {
      console.error('❌ Error de Multer en Entrenador:', err);
      return res.status(400).json({ success: false, message: err.message });
    }
    next();
  });
};

export const uploadDocumentosObservador = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter,
}).fields([{ name: 'foto', maxCount: 1 }]);

export const uploadDocumentosOrganizador = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter,
}).fields([
  { name: 'foto', maxCount: 1 },
  { name: 'ine', maxCount: 1 },
]);

export const uploadDocumentosEquipo = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter,
}).single('logo_equipo');

export const uploadDocumentosArbitro = multer({
  storage: multer.diskStorage({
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
