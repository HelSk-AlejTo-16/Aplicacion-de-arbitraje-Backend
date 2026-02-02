"use strict";
// controllers/actaPartidoController.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActaPartidoController = void 0;
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const archiver_1 = __importDefault(require("archiver"));
const actaPartidoService_1 = __importDefault(require("../../services/ligas/acta/actaPartidoService"));
class ActaPartidoController {
    /**
     * Genera el acta de un partido específico
     * GET /api/actas/partido/:partidoId
     */
    async generarActaPartido(req, res) {
        try {
            const { partidoId } = req.params;
            if (!partidoId) {
                return res.status(400).json({
                    success: false,
                    message: 'El ID del partido es requerido'
                });
            }
            const pdfPath = await actaPartidoService_1.default.generarPDFActa(partidoId);
            // Descargar el archivo
            res.download(pdfPath, `acta_partido_${partidoId}.pdf`, (err) => {
                if (err) {
                    console.error('Error al descargar PDF:', err);
                    return res.status(500).json({
                        success: false,
                        message: 'Error al descargar el PDF'
                    });
                }
                // Opcional: Eliminar el archivo después de descargarlo
                // fs.unlinkSync(pdfPath);
            });
        }
        catch (error) {
            console.error('Error generando acta:', error);
            res.status(500).json({
                success: false,
                message: error.message || 'Error generando el acta del partido'
            });
        }
    }
    /**
     * Genera las actas de todos los partidos de una liga
     * GET /api/actas/liga/:ligaId
     */
    async generarActasPorLiga(req, res) {
        try {
            const { ligaId } = req.params;
            if (!ligaId) {
                return res.status(400).json({
                    success: false,
                    message: 'El ID de la liga es requerido'
                });
            }
            const pdfPaths = await actaPartidoService_1.default.generarActasPorLiga(ligaId);
            if (pdfPaths.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'No se generaron actas. Verifica que haya partidos finalizados.'
                });
            }
            // Si es solo un archivo, descargarlo directamente
            if (pdfPaths.length === 1) {
                return res.download(pdfPaths[0], path_1.default.basename(pdfPaths[0]), (err) => {
                    if (err) {
                        console.error('Error al descargar PDF:', err);
                    }
                });
            }
            // Si son múltiples archivos, crear un ZIP
            const zipPath = path_1.default.join(path_1.default.dirname(pdfPaths[0]), `actas_liga_${ligaId}_${Date.now()}.zip`);
            const output = fs_1.default.createWriteStream(zipPath);
            const archive = (0, archiver_1.default)('zip', { zlib: { level: 9 } });
            output.on('close', () => {
                res.download(zipPath, `actas_liga_${ligaId}.zip`, (err) => {
                    if (err) {
                        console.error('Error al descargar ZIP:', err);
                    }
                    // Limpiar archivos temporales
                    fs_1.default.unlinkSync(zipPath);
                    pdfPaths.forEach(pdfPath => {
                        if (fs_1.default.existsSync(pdfPath)) {
                            fs_1.default.unlinkSync(pdfPath);
                        }
                    });
                });
            });
            archive.on('error', (err) => {
                throw err;
            });
            archive.pipe(output);
            // Agregar cada PDF al archivo ZIP
            pdfPaths.forEach(pdfPath => {
                archive.file(pdfPath, { name: path_1.default.basename(pdfPath) });
            });
            await archive.finalize();
        }
        catch (error) {
            console.error('Error generando actas por liga:', error);
            res.status(500).json({
                success: false,
                message: error.message || 'Error generando las actas de la liga'
            });
        }
    }
    /**
     * Genera las actas de todos los partidos de una jornada
     * GET /api/actas/jornada/:jornadaId
     */
    async generarActasPorJornada(req, res) {
        try {
            const { jornadaId } = req.params;
            if (!jornadaId) {
                return res.status(400).json({
                    success: false,
                    message: 'El ID de la jornada es requerido'
                });
            }
            const pdfPaths = await actaPartidoService_1.default.generarActaPorJornada(jornadaId);
            if (pdfPaths.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'No se generaron actas. Verifica que haya partidos finalizados.'
                });
            }
            // Si es solo un archivo, descargarlo directamente
            if (pdfPaths.length === 1) {
                return res.download(pdfPaths[0], path_1.default.basename(pdfPaths[0]));
            }
            // Si son múltiples archivos, crear un ZIP
            const zipPath = path_1.default.join(path_1.default.dirname(pdfPaths[0]), `actas_jornada_${jornadaId}_${Date.now()}.zip`);
            const output = fs_1.default.createWriteStream(zipPath);
            const archive = (0, archiver_1.default)('zip', { zlib: { level: 9 } });
            output.on('close', () => {
                res.download(zipPath, `actas_jornada_${jornadaId}.zip`, (err) => {
                    if (err) {
                        console.error('Error al descargar ZIP:', err);
                    }
                    // Limpiar archivos temporales
                    fs_1.default.unlinkSync(zipPath);
                    pdfPaths.forEach(pdfPath => {
                        if (fs_1.default.existsSync(pdfPath)) {
                            fs_1.default.unlinkSync(pdfPath);
                        }
                    });
                });
            });
            archive.on('error', (err) => {
                throw err;
            });
            archive.pipe(output);
            pdfPaths.forEach(pdfPath => {
                archive.file(pdfPath, { name: path_1.default.basename(pdfPath) });
            });
            await archive.finalize();
        }
        catch (error) {
            console.error('Error generando actas por jornada:', error);
            res.status(500).json({
                success: false,
                message: error.message || 'Error generando las actas de la jornada'
            });
        }
    }
    /**
     * Obtiene los datos del acta sin generar PDF (para preview)
     * GET /api/actas/partido/:partidoId/datos
     */
    async obtenerDatosActa(req, res) {
        try {
            const { partidoId } = req.params;
            if (!partidoId) {
                return res.status(400).json({
                    success: false,
                    message: 'El ID del partido es requerido'
                });
            }
            const datosActa = await actaPartidoService_1.default.obtenerDatosPartidoCompleto(partidoId);
            res.status(200).json({
                success: true,
                data: datosActa
            });
        }
        catch (error) {
            console.error('Error obteniendo datos del acta:', error);
            res.status(500).json({
                success: false,
                message: error.message || 'Error obteniendo los datos del acta'
            });
        }
    }
}
exports.ActaPartidoController = ActaPartidoController;
exports.default = new ActaPartidoController();
