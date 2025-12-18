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
        resource_type: 'auto',
        use_filename: true,
        unique_filename: true
      });

      // Borramos el archivo local temporal para no llenar el servidor
 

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
 static async eliminarArchivo(publicId: string): Promise<void> {
    try {
      if (!publicId) return;
      console.log('🗑️ Eliminando archivo anterior:', publicId);

      const result =  await cloudinary.uploader.destroy(publicId);

      if(result.result != 'ok'){
        await cloudinary.uploader.destroy(publicId, { resource_type: 'raw' });
      }
     
    } catch (error) {
      console.error('⚠️ Error eliminando imagen de Cloudinary:', error);
    }
  }

  /**
   * Extrae el Public ID de una URL de Cloudinary
   */
  static obtenerPublicIdDeUrl(url: string): string {
    try {
      if (!url) return '';
      // Regex para obtener lo que está después de la versión (v1234...) y antes de la extensión (.jpg)
      const splitUrl = url.split('/');
      const filename = splitUrl[splitUrl.length - 1]; // imagen.jpg
      const nombreSinExt = filename.split('.')[0]; // imagen
      
    
      
      // OPCIÓN MÁS ROBUSTA:
      const regex = /BIOPRODE\/(?:v\d+\/)?(.+)\.[a-z]+$/i;
      const match = url.match(regex);
      
      if (match && match[1]) {
         return `BIOPRODE/${match[1]}`; 
      }
      
      return '';
    } catch (error) {
      return '';
    }
  }
}