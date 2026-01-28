// middlewares/upload.middleware.ts
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Request, Response, NextFunction } from 'express';


// Crear carpeta si no existe
const uploadDir = 'uploads/documentos/participantes';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configuración de almacenamiento
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  }
});

// Filtro de archivos (solo PDF, JPG, PNG)
const fileFilter = (req: Request, file: Express.Multer.File, cb: any) => {
  const allowedTypes = /jpeg|jpg|png|pdf/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Solo se permiten archivos PDF, JPG, JPEG y PNG'));
  }
};
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // Límite de 5MB
    fileFilter: fileFilter
});

// Configuración de multer para documentos de participantes
export const uploadDocumentosParticipante = multer({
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
  { name: 'rua', maxCount: 1 },
  { name: 'ine', maxCount: 1 }
]);

// Configuración base de Multer
const uploadLol = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: fileFilter
}).fields([
  { name: 'foto', maxCount: 1 },
]);

export const uploadDocumentosEntrenador = (req: Request, res: Response, next: NextFunction) => {
  uploadLol(req, res, (err: any) => {
    if (err) {
      console.error("❌ Error de Multer en Entrenador:", err);
      return res.status(400).json({ success: false, message: err.message });
    }

    // DEBUG: Verificar si Multer llenó el body
    console.log("✅ Multer finalizado");
    console.log("Contenido de req.body tras Multer:", req.body);
    console.log("Archivos recibidos:", req.files);

    next(); // Ahora sí pasamos al parser y luego al controller
  });
};

export const uploadDocumentosObservador = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: fileFilter
}).fields([
  { name: 'foto', maxCount: 1 } 
]);

export const uploadDocumentosOrganizador = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: fileFilter
}).fields([
  { name: 'foto', maxCount: 1 },       // Foto de perfil
  { name: 'ine', maxCount: 1 }         // INE del organizador
]);

export const uploadDocumentosEquipo = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  },
  fileFilter: fileFilter
}).single('logo_equipo'); 
export const uploadDocumentosArbitro = multer({
    storage: multer.diskStorage({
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