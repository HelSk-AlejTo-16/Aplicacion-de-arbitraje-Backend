"use strict";
// controllers/partidos/partidos.controller.ts
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PartidoController = void 0;
const comenzarPartido_service_1 = require("../../services/partidos/comenzarPartido.service");
const finalizarPartido_service_1 = require("../../services/partidos/finalizarPartido.service");
const Formulariosatisfaccion_service_1 = __importDefault(require("../../services/Formulariosatisfaccion/Formulariosatisfaccion.service"));
class PartidoController {
    /**
     * POST /partidos/:id/iniciar
     * Inicia un partido con las alineaciones completas
     */
    static async iniciarPartido(req, res) {
        try {
            const { id } = req.params;
            const { hora_inicio_real, id_arbitro, alineacion_local, alineacion_visitante, condiciones_climaticas, observaciones_inicio } = req.body;
            console.log(req.body);
            // Validar campos requeridos
            if (!hora_inicio_real || !id_arbitro) {
                res.status(400).json({
                    success: false,
                    message: 'Faltan campos requeridos',
                    errors: ['Se requiere hora_inicio_real e id_arbitro']
                });
                return;
            }
            if (!alineacion_local || !alineacion_visitante) {
                res.status(400).json({
                    success: false,
                    message: 'Faltan alineaciones',
                    errors: ['Se requieren las alineaciones de ambos equipos']
                });
                return;
            }
            const resultado = await comenzarPartido_service_1.ComenzarPartidoService.iniciarPartido({
                id_partido: id,
                hora_inicio_real,
                id_arbitro,
                alineacion_local,
                alineacion_visitante,
                condiciones_climaticas,
                observaciones_inicio
            });
            if (resultado.success) {
                res.status(200).json(resultado);
            }
            else {
                res.status(400).json(resultado);
            }
        }
        catch (error) {
            console.error('Error en iniciarPartido:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor',
                errors: [error instanceof Error ? error.message : 'Error desconocido']
            });
        }
    }
    /**
     * GET /partidos/:id/puede-iniciar
     * Verifica si un partido puede iniciarse
     */
    static async puedeIniciar(req, res) {
        try {
            const { id } = req.params;
            const resultado = await comenzarPartido_service_1.ComenzarPartidoService.puedeIniciarPartido(id);
            res.status(200).json(resultado);
        }
        catch (error) {
            console.error('Error en puedeIniciar:', error);
            res.status(500).json({
                puede: false,
                razones: ['Error al verificar el partido']
            });
        }
    }
    /**
     * GET /partidos/:id/estado
     * Obtiene el estado actual del partido
     */
    static async obtenerEstado(req, res) {
        try {
            const { id } = req.params;
            const Partido = (await Promise.resolve().then(() => __importStar(require('../../models/BD/Partido')))).default;
            const partido = await Partido.findById(id).select('estado acta_cerrada');
            if (!partido) {
                res.status(404).json({
                    success: false,
                    message: 'Partido no encontrado'
                });
                return;
            }
            res.status(200).json({
                success: true,
                estado: partido.estado,
                acta_cerrada: partido.acta_cerrada
            });
        }
        catch (error) {
            console.error('Error en obtenerEstado:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener estado'
            });
        }
    }
    /**
     * GET /partidos/:id
     * Obtiene un partido por ID
     */
    static async obtenerPartido(req, res) {
        try {
            const { id } = req.params;
            const Partido = (await Promise.resolve().then(() => __importStar(require('../../models/BD/Partido')))).default;
            const partido = await Partido.findById(id);
            if (!partido) {
                res.status(404).json({
                    success: false,
                    message: 'Partido no encontrado'
                });
                return;
            }
            res.status(200).json({
                success: true,
                data: partido
            });
        }
        catch (error) {
            console.error('Error en obtenerPartido:', error);
            res.status(500).json({
                success: false,
                message: 'Error al obtener partido'
            });
        }
    }
    /**
     * POST /partidos/:id/finalizar
     * Finaliza un partido
     */
    static async finalizarPartido(req, res) {
        try {
            const { id } = req.params;
            const { id_arbitro, hora_termino_manual, tiempo_adicional_total, observaciones_cierre, cerrar_acta } = req.body;
            if (!id_arbitro) {
                res.status(400).json({
                    success: false,
                    message: 'Falta id_arbitro'
                });
                return;
            }
            const resultado = await finalizarPartido_service_1.TerminarPartidoService.finalizarPartido({
                id_partido: id,
                id_arbitro,
                hora_termino_manual,
                tiempo_adicional_total,
                observaciones_cierre,
                cerrar_acta
            });
            if (resultado.success) {
                res.status(200).json(resultado);
            }
            else {
                res.status(400).json(resultado);
            }
        }
        catch (error) {
            console.error('Error en finalizarPartido:', error);
            res.status(500).json({
                success: false,
                message: 'Error interno del servidor'
            });
        }
    }
    /**
     * GET /partidos/:id/puede-terminar
     * Verifica si un partido puede finalizarse
     */
    static async puedeFinalizar(req, res) {
        try {
            const { id } = req.params;
            const resultado = await finalizarPartido_service_1.TerminarPartidoService.puedeFinalizarPartido(id);
            res.status(200).json(resultado);
        }
        catch (error) {
            console.error('Error en puedeFinalizar:', error);
            res.status(500).json({
                puede: false,
                razones: ['Error al verificar el partido']
            });
        }
        try {
            await Formulariosatisfaccion_service_1.default.crearFormulariosPartido(req.params.id);
            console.log('📋 Formularios de satisfacción creados');
        }
        catch (error) {
            console.error('⚠️ Error creando formularios:', error.message);
            // No falla el flujo principal
        }
    }
}
exports.PartidoController = PartidoController;
