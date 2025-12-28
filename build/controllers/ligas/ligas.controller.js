"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LigaController = void 0;
const createLigas_service_1 = __importDefault(require("../../services/ligas/create/createLigas.service"));
const getLigas_service_1 = __importDefault(require("../../services/ligas/get/getLigas.service"));
class LigaController {
    // POST: Crear liga vacía
    static async crearLiga(req, res) {
        try {
            console.log(req.body);
            const data = await createLigas_service_1.default.crearLiga(req.body);
            res.status(201).json({
                success: true,
                message: "Liga creada con éxito",
                data
            });
        }
        catch (error) {
            console.log(error.message);
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // GET: Listar ligas de un organizador
    static async listarPorOrganizador(req, res) {
        try {
            const { clave } = req.params;
            const data = await getLigas_service_1.default.obtenerLigasPorOrganizador(clave);
            res.json({
                success: true,
                message: "Ligas recuperadas",
                data
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // GET: Detalle completo de una liga
    static async detalleLiga(req, res) {
        try {
            const data = await getLigas_service_1.default.obtenerDetalleLiga(req.params.id);
            if (!data) {
                return res.status(404).json({
                    success: false,
                    message: "Liga no encontrada",
                    data: null
                });
            }
            res.json({
                success: true,
                message: "Detalle de liga obtenido",
                data
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // GET: Listar ligas por estado
    static async listarPorEstado(req, res) {
        try {
            const { estado } = req.params;
            const data = await getLigas_service_1.default.obtenerLigasPorEstado(estado);
            res.json({
                success: true,
                message: `Ligas con estado '${estado}' recuperadas`,
                data
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // GET: Listar ligas por temporada
    static async listarPorTemporada(req, res) {
        try {
            const { temporada } = req.params;
            const data = await getLigas_service_1.default.obtenerLigasPorTemporada(temporada);
            res.json({
                success: true,
                message: `Ligas de temporada '${temporada}' recuperadas`,
                data
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // GET: Listar todas las ligas (con paginación opcional)
    static async listarTodas(req, res) {
        try {
            const limite = req.query.limite ? parseInt(req.query.limite) : undefined;
            const pagina = req.query.pagina ? parseInt(req.query.pagina) : undefined;
            const data = await getLigas_service_1.default.obtenerTodasLasLigas(limite, pagina);
            res.json({
                success: true,
                message: "Todas las ligas recuperadas",
                data
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
}
exports.LigaController = LigaController;
