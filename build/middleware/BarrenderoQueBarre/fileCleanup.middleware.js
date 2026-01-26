"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.fileCleanupMiddleware = void 0;
const fs_1 = __importDefault(require("fs"));
const fileCleanupMiddleware = (req, res, next) => {
    res.on('finish', () => {
        // 1. Verificar si hay un archivo único (upload.single)
        if (req.file && req.file.path) {
            borrarArchivo(req.file.path);
        }
        // 2. Verificar si hay múltiples archivos (upload.array o upload.fields)
        if (req.files) {
            const files = req.files;
            // Si es un array (upload.array)
            if (Array.isArray(files)) {
                files.forEach((file) => borrarArchivo(file.path));
            }
            // Si es un objeto (upload.fields)
            else {
                Object.values(files).forEach((fileArray) => {
                    fileArray.forEach((file) => borrarArchivo(file.path));
                });
            }
        }
    });
    next();
};
exports.fileCleanupMiddleware = fileCleanupMiddleware;
// Función auxiliar para borrar sin detener el proceso si falla
const borrarArchivo = (path) => {
    fs_1.default.unlink(path, (err) => {
        if (err) {
            if (err.code !== 'ENOENT') {
                console.error(`⚠️ Error al intentar limpiar archivo temporal (${path}):`, err.message);
            }
        }
        else {
            // Opcional: Descomentar para depurar
            console.log(`🗑️ Archivo temporal eliminado automáticamente: ${path}`);
        }
    });
};
