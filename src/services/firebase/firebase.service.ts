import { bucket } from '../../config/firebase.config';
import fs from 'fs-extra';
import path from 'path';
import sharp from 'sharp';

export class FirebaseStorageService {
  /**
   * Sube un archivo a Firebase Storage
   * @param filePath Ruta local del archivo temporal
   * @param carpeta Carpeta en Firebase (ej: 'participantes/documentos')
   */
  static async subirArchivo(
    filePath: string, 
    carpeta: string
  ): Promise<{ url: string; path: string }> {
    try {
      console.log(`📤 Procesando archivo: ${filePath}`);
      
      const fileName = path.basename(filePath);
      const storagePath = `${carpeta}/${fileName}`;
      const esImagen = /\.(jpg|jpeg|png|gif|webp)$/i.test(fileName);
      const esPDF = fileName.toLowerCase().endsWith('.pdf');

      let fileBuffer: Buffer;
      let contentType: string;

      // 🖼️ Optimizar imágenes antes de subir
      if (esImagen) {
        console.log('🎨 Optimizando imagen...');
        fileBuffer = await sharp(filePath)
          .resize(1200, 1200, { 
            fit: 'inside', 
            withoutEnlargement: true 
          })
          .jpeg({ quality: 85 })
          .toBuffer();
        contentType = 'image/jpeg';
      } 
      // 📄 PDFs sin procesar
      else if (esPDF) {
        fileBuffer = await fs.readFile(filePath);
        contentType = 'application/pdf';
      } 
      // 📦 Otros archivos
      else {
        fileBuffer = await fs.readFile(filePath);
        contentType = 'application/octet-stream';
      }

      // ☁️ Subir a Firebase Storage
      const file = bucket.file(storagePath);
      
      await file.save(fileBuffer, {
        metadata: {
          contentType: contentType,
          metadata: {
            firebaseStorageDownloadTokens: Date.now().toString()
          }
        },
        public: true,  // 🌐 Hacer público
        validation: false
      });

      // 🔓 Asegurar que sea público
      await file.makePublic();

      // 🔗 Obtener URL pública
      const publicUrl = `https://storage.googleapis.com/${bucket.name}/${storagePath}`;

      // 🗑️ Borrar archivo temporal local
      await fs.unlink(filePath).catch(() => {});

      console.log(`✅ Archivo subido exitosamente a Firebase Storage`);
      console.log(`🔗 URL: ${publicUrl}`);

      return { 
        url: publicUrl, 
        path: storagePath 
      };

    } catch (error: any) {
      // Limpiar archivo temporal en caso de error
      await fs.unlink(filePath).catch(() => {});
      
      console.error('❌ Error subiendo archivo a Firebase:', error);
      throw new Error(`Error al subir archivo a Firebase Storage: ${error.message}`);
    }
  }

  /**
   * Elimina un archivo de Firebase Storage
   * @param storagePath Path del archivo en Firebase (ej: 'participantes/documentos/archivo.pdf')
   */
  static async eliminarArchivo(storagePath: string): Promise<void> {
    try {
      if (!storagePath) {
        console.log('⚠️ No se proporcionó path para eliminar');
        return;
      }

      console.log(`🗑️ Eliminando archivo de Firebase: ${storagePath}`);
      
      const file = bucket.file(storagePath);
      await file.delete();
      
      console.log('✅ Archivo eliminado exitosamente');
    } catch (error: any) {
      console.error('⚠️ Error eliminando archivo de Firebase:', error.message);
      // No lanzamos error porque puede que el archivo ya no exista
    }
  }

  /**
   * Extrae el storage path de una URL de Firebase
   * @param url URL completa de Firebase Storage
   * @returns Storage path (ej: 'participantes/documentos/archivo.pdf')
   */
  static obtenerPathDeUrl(url: string): string {
    try {
      if (!url || !url.includes('storage.googleapis.com')) {
        return '';
      }
      
      // URL format: https://storage.googleapis.com/bucket-name/path/to/file.pdf
      const bucketName = bucket.name;
      const regex = new RegExp(`storage\\.googleapis\\.com/${bucketName}/(.+)$`);
      const match = url.match(regex);
      
      if (match && match[1]) {
        return decodeURIComponent(match[1]);
      }
      
      return '';
    } catch (error) {
      console.error('Error extrayendo path de URL:', error);
      return '';
    }
  }

  /**
   * Verifica si un archivo existe en Firebase Storage
   * @param storagePath Path del archivo
   */
  static async existeArchivo(storagePath: string): Promise<boolean> {
    try {
      const file = bucket.file(storagePath);
      const [exists] = await file.exists();
      return exists;
    } catch (error) {
      return false;
    }
  }

}