"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JornadasController = void 0;
const getJornadas_service_1 = __importDefault(require("../../../services/ligas/jornadas/get/getJornadas.service"));
class JornadasController {
    // GET: Obtener todas las jornadas de una liga con sus partidos por categoría
    static async obtenerJornadasConPartidos(req, res) {
        try {
            const { idLiga } = req.params;
            // Validar que el idLiga sea proporcionado
            if (!idLiga) {
                return res.status(400).json({
                    success: false,
                    message: "El ID de la liga es requerido",
                    data: null
                });
            }
            // Llamar al servicio que realmente existe
            const data = await getJornadas_service_1.default.getJornadasConEquiposByIdLiga(idLiga);
            res.json({
                success: true,
                message: `Jornadas obtenidas correctamente para la liga ${idLiga}`,
                data: data
            });
        }
        catch (error) {
            console.error('Error en obtenerJornadasConPartidos:', error);
            res.status(500).json({
                success: false,
                message: error.message || 'Error al obtener jornadas',
                data: null
            });
        }
    }
}
exports.JornadasController = JornadasController;
