import { Request, Response, NextFunction } from 'express';
import fs from 'fs';

export const fileCleanupMiddleware = (req: Request, res: Response, next: NextFunction) => {
 
  res.on('finish', () => {
    
    // 1. Verificar si hay un archivo único (upload.single)
    if (req.file && req.file.path) {
      borrarArchivo(req.file.path);
    }

    // 2. Verificar si hay múltiples archivos (upload.array o upload.fields)
    if (req.files) {
      const files: any = req.files;
      
      // Si es un array (upload.array)
      if (Array.isArray(files)) {
        files.forEach((file: any) => borrarArchivo(file.path));
      } 
      // Si es un objeto (upload.fields)
      else {
        Object.values(files).forEach((fileArray: any) => {
          fileArray.forEach((file: any) => borrarArchivo(file.path));
        });
      }
    }
  });

  next();
};

// Función auxiliar para borrar sin detener el proceso si falla
const borrarArchivo = (path: string) => {
  fs.unlink(path, (err) => {
    if (err) {
   
      if (err.code !== 'ENOENT') {
        console.error(`⚠️ Error al intentar limpiar archivo temporal (${path}):`, err.message);
      }
    } else {
      // Opcional: Descomentar para depurar
      console.log(`🗑️ Archivo temporal eliminado automáticamente: ${path}`);
    }
  });
};