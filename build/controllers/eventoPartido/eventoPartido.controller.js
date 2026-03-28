"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventosPartidoController = void 0;
const eventoPartido_service_1 = require("../../services/eventoPartido/eventoPartido.service");
class EventosPartidoController {
    // ============================================
    // POST /api/partidos/:id/gol
    // Registrar un gol
    // ============================================
    static async registrarGol(req, res) {
        try {
            const { id } = req.params;
            const { minuto, equipo, jugador, asistencia, es_penal, es_autogol, descripcion } = req.body;
            // Obtener ID del árbitro del token o del body
            const id_arbitro = req.user?.id || req.body.id_arbitro;
            // Validaciones básicas
            if (!id_arbitro) {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado',
                    errors: ['No se encontró ID de árbitro']
                });
            }
            if (minuto === undefined || minuto === null) {
                return res.status(400).json({
                    success: false,
                    message: 'Datos incompletos',
                    errors: ['El minuto es requerido']
                });
            }
            if (!equipo || !['local', 'visitante'].includes(equipo)) {
                return res.status(400).json({
                    success: false,
                    message: 'Datos incompletos',
                    errors: ['El equipo debe ser "local" o "visitante"']
                });
            }
            if (!jugador || !jugador.id_jugador || !jugador.nombre || jugador.numero === undefined) {
                return res.status(400).json({
                    success: false,
                    message: 'Datos incompletos',
                    errors: ['Los datos del jugador son requeridos (id_jugador, nombre, numero)']
                });
            }
            // Llamar al servicio
            const resultado = await eventoPartido_service_1.EventosPartidoService.registrarGol({
                id_partido: id,
                id_arbitro,
                minuto,
                equipo,
                jugador,
                asistencia,
                es_penal,
                es_autogol,
                descripcion
            });
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            console.error('Error en registrarGol:', error);
            return res.status(500).json({
                success: false,
                message: 'Error interno del servidor',
                errors: [error.message]
            });
        }
    }
    // ============================================
    // DELETE /api/partidos/:id/gol/anular
    // Anular un gol registrado
    // ============================================
    static async anularGol(req, res) {
        try {
            const { id } = req.params;
            const { minuto, id_jugador, motivo } = req.body;
            const id_arbitro = req.user?.id || req.body.id_arbitro;
            if (!id_arbitro) {
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado',
                    errors: ['No se encontró ID de árbitro']
                });
            }
            if (minuto === undefined || !id_jugador || !motivo) {
                return res.status(400).json({
                    success: false,
                    message: 'Datos incompletos',
                    errors: ['Se requiere minuto, id_jugador y motivo para anular un gol']
                });
            }
            const resultado = await eventoPartido_service_1.EventosPartidoService.anularGol(id, id_arbitro, minuto, id_jugador, motivo);
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            console.error('Error en anularGol:', error);
            return res.status(500).json({
                success: false,
                message: 'Error interno del servidor',
                errors: [error.message]
            });
        }
    }
    // ============================================
    // GET /api/partidos/:id/goles
    // Obtener todos los goles de un partido
    // ============================================
    static async obtenerGoles(req, res) {
        try {
            const { id } = req.params;
            const resultado = await eventoPartido_service_1.EventosPartidoService.obtenerGoles(id);
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            console.error('Error en obtenerGoles:', error);
            return res.status(500).json({
                success: false,
                message: 'Error interno del servidor',
                errors: [error.message]
            });
        }
    }
    // ============================================
    // GET /api/partidos/:id/integrantes
    // Obtener todos los jugadores de ambos equipos
    // ============================================
    static async obtenerIntegrantes(req, res) {
        try {
            const { id } = req.params;
            const resultado = await eventoPartido_service_1.EventosPartidoService.obtenerIntegrantesEquipos(id);
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            console.error('Error en obtenerIntegrantes:', error);
            return res.status(500).json({
                success: false,
                message: 'Error interno del servidor',
                errors: [error.message]
            });
        }
    }
    static async registrarLesion(req, res) {
        try {
            const { id_partido } = req.params;
            const { id_arbitro, minuto, equipo, jugador, gravedad_lesion, zonas_lesion, descripcion, } = req.body;
            const result = await eventoPartido_service_1.EventosPartidoService.registrarLesion({
                id_partido,
                id_arbitro,
                minuto,
                equipo,
                jugador,
                gravedad_lesion,
                zonas_lesion,
                descripcion,
            });
            res.status(result.success ? 201 : 400).json(result);
        }
        catch (error) {
            res.status(500).json({ success: false, message: 'Error interno', errors: [String(error)] });
        }
    }
}
exports.EventosPartidoController = EventosPartidoController;
