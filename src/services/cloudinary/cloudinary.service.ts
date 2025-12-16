import cloudinary from '../../config/cloudinary';
import fs from 'fs-extra';

export class CloudinaryService {

  /**
   * Sube un archivo a Cloudinary y devuelve la URL segura
   * @param filePath Ruta local del archivo temporal
   * @param carpeta Nombre de la carpeta en Cloudinary (ej: 'participantes/documentos')
   */

  static async subirArchivo(filePath: string, carpeta: string): Promise<{ url: string; public_id: string }> {
    try {
      const resultado = await cloudinary.uploader.upload(filePath, {
        folder: `BIOPRODE/${carpeta}`, 
        resource_type: 'auto', // Detecta si es imagen o PDF
        use_filename: true,
        unique_filename: true
      });

      // Borramos el archivo local temporal para no llenar el servidor
      await fs.unlink(filePath);

      return {
        url: resultado.secure_url,
        public_id: resultado.public_id
      };

    } catch (error) {
      // Si falla, intentamos borrar el archivo local igual
      await fs.unlink(filePath).catch(() => {}); 
      console.error('Error subiendo a Cloudinary:', error);
      throw new Error('Error al subir la imagen/documento');
    }
  }

  /**
   * Elimina un archivo de Cloudinary (Útil para updates o deletes)
   */
  static async eliminarArchivo(public_id: string): Promise<void> {
    try {
      await cloudinary.uploader.destroy(public_id);
    } catch (error) {
      console.error('Error eliminando de Cloudinary:', error);
    }
  }
}