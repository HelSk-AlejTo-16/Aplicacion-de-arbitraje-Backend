"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CloudinaryService = void 0;
const cloudinary_1 = __importDefault(require("../../config/cloudinary"));
const fs_extra_1 = __importDefault(require("fs-extra"));
class CloudinaryService {
    /**
     * Sube un archivo a Cloudinary y devuelve la URL segura
     * @param filePath Ruta local del archivo temporal
     * @param carpeta Nombre de la carpeta en Cloudinary (ej: 'participantes/documentos')
     */
    static async subirArchivo(filePath, carpeta) {
        try {
            const resultado = await cloudinary_1.default.uploader.upload(filePath, {
                folder: `BIOPRODE/${carpeta}`,
                resource_type: 'auto', // Detecta si es imagen o PDF
                use_filename: true,
                unique_filename: true
            });
            // Borramos el archivo local temporal para no llenar el servidor
            await fs_extra_1.default.unlink(filePath);
            return {
                url: resultado.secure_url,
                public_id: resultado.public_id
            };
        }
        catch (error) {
            // Si falla, intentamos borrar el archivo local igual
            await fs_extra_1.default.unlink(filePath).catch(() => { });
            console.error('Error subiendo a Cloudinary:', error);
            throw new Error('Error al subir la imagen/documento');
        }
    }
    /**
     * Elimina un archivo de Cloudinary (Útil para updates o deletes)
     */
    static async eliminarArchivo(public_id) {
        try {
            await cloudinary_1.default.uploader.destroy(public_id);
        }
        catch (error) {
            console.error('Error eliminando de Cloudinary:', error);
        }
    }
}
exports.CloudinaryService = CloudinaryService;
