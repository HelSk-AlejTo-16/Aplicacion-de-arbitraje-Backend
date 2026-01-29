"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PartidoController = void 0;
const finalizarPartido_service_1 = require("./../../services/partidos/finalizarPartido.service");
const comenzarPartido_service_1 = require("../../services/partidos/comenzarPartido.service");
const Partido_1 = __importDefault(require("../../models/BD/Partido"));
class PartidoController {
    /**
     * POST /api/partidos/:id/iniciar
     * Iniciar un partido
     */
    static async iniciarPartido(req, res) {
        try {
            const { id } = req.params;
            const { hora_inicio_real, condiciones_climaticas, observaciones_inicio } = req.body;
            // Opción 1: Type Assertion con 'as any'
            const id_arbitro = req.user?.id || req.body.id_arbitro;
            if (!id_arbitro) {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado',
                    errors: ['No se encontró ID de árbitro']
                });
            }
            if (!hora_inicio_real) {
                return res.status(400).json({
                    success: false,
                    message: 'Datos incompletos',
                    errors: ['hora_inicio_real es requerido']
                });
            }
            const data = await comenzarPartido_service_1.ComenzarPartidoService.iniciarPartido({
                id_partido: id,
                hora_inicio_real,
                condiciones_climaticas,
                observaciones_inicio,
                id_arbitro
            });
            res.status(data.success ? 200 : 400).json(data);
        }
        catch (error) {
            console.error('Error en iniciarPartido:', error);
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    /**
     * POST /api/partidos/:id/finalizar
     * Finalizar un partido
     */
    static async finalizarPartido(req, res) {
        try {
            const { id } = req.params;
            const { hora_termino_manual, tiempo_adicional_total, observaciones_cierre, cerrar_acta } = req.body;
            // Opción 1: Type Assertion con 'as any'
            const id_arbitro = req.user?.id || req.body.id_arbitro;
            if (!id_arbitro) {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado',
                    errors: ['No se encontró ID de árbitro']
                });
            }
            const data = await finalizarPartido_service_1.TerminarPartidoService.finalizarPartido({
                id_partido: id,
                id_arbitro,
                hora_termino_manual,
                tiempo_adicional_total,
                observaciones_cierre,
                cerrar_acta
            });
            res.status(data.success ? 200 : 400).json(data);
        }
        catch (error) {
            console.error('Error en finalizarPartido:', error);
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    /**
     * GET /api/partidos/:id/puede-iniciar
     * Verificar si un partido puede ser iniciado
     */
    static async puedeIniciar(req, res) {
        try {
            const { id } = req.params;
            const data = await comenzarPartido_service_1.ComenzarPartidoService.puedeIniciarPartido(id);
            res.json(data);
        }
        catch (error) {
            res.status(500).json({
                puede: false,
                razones: ['Error al verificar partido']
            });
        }
    }
    /**
     * GET /api/partidos/:id
     * Obtener un partido por ID
     */
    static async obtenerPartido(req, res) {
        try {
            const { id } = req.params;
            const partido = await Partido_1.default.findById(id);
            if (!partido) {
                return res.status(404).json({
                    success: false,
                    message: 'Partido no encontrado',
                    data: null
                });
            }
            res.json({
                success: true,
                message: 'Partido obtenido',
                data: partido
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
    /**
     * GET /api/partidos/:id/estado
     * Obtener estado actual del partido (para polling)
     */
    static async obtenerEstado(req, res) {
        try {
            const { id } = req.params;
            const partido = await Partido_1.default.findById(id)
                .select('estado horarios resultado eventos acta_cerrada');
            if (!partido) {
                return res.status(404).json({
                    success: false,
                    message: 'Partido no encontrado'
                });
            }
            res.json({
                success: true,
                data: {
                    estado: partido.estado,
                    acta_cerrada: partido.acta_cerrada,
                    hora_inicio_real: partido.horarios.real?.hora_inicio,
                    hora_termino_real: partido.horarios.real?.hora_termino,
                    resultado: partido.resultado,
                    total_eventos: partido.eventos?.length || 0
                }
            });
        }
        catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
    /**
     * GET /api/partidos/:id/puede-finalizar
     * Verificar si un partido puede ser finalizado
     */
    static async puedeFinalizar(req, res) {
        try {
            const { id } = req.params;
            const data = await finalizarPartido_service_1.TerminarPartidoService.puedeFinalizarPartido(id);
            res.json(data);
        }
        catch (error) {
            res.status(500).json({
                puede: false,
                razones: ['Error al verificar partido']
            });
        }
    }
}
exports.PartidoController = PartidoController;
