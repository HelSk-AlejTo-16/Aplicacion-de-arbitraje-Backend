"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventosCompletosController = void 0;
const eventosCompletos_service_1 = require("../../services/eventoPartido/eventosCompletos.service");
class EventosCompletosController {
    // ============================================
    // POST /api/partidos/:id/cambio
    // ============================================
    static async registrarCambio(req, res) {
        try {
            const { id } = req.params;
            const { minuto, equipo, jugador_sale, jugador_entra, motivo, descripcion } = req.body;
            const id_arbitro = req.user?.id || req.body.id_arbitro;
            if (!id_arbitro) {
                return res.status(401).json({ success: false, message: 'No autorizado', errors: ['No se encontró ID de árbitro'] });
            }
            if (minuto === undefined || !equipo || !jugador_sale || !jugador_entra) {
                return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['Se requiere minuto, equipo, jugador_sale y jugador_entra'] });
            }
            const resultado = await eventosCompletos_service_1.EventosCompletosService.registrarCambio({
                id_partido: id,
                id_arbitro,
                minuto,
                equipo,
                jugador_sale,
                jugador_entra,
                motivo,
                descripcion
            });
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            return res.status(500).json({ success: false, message: 'Error interno', errors: [error.message] });
        }
    }
    // ============================================
    // POST /api/partidos/:id/lesion
    // ============================================
    static async registrarLesion(req, res) {
        try {
            const { id } = req.params;
            const { minuto, equipo, jugador, tipo_lesion, zona_afectada, requirio_atencion_medica, abandono_partido, descripcion } = req.body;
            const id_arbitro = req.user?.id || req.body.id_arbitro;
            if (!id_arbitro) {
                return res.status(401).json({ success: false, message: 'No autorizado', errors: ['No se encontró ID de árbitro'] });
            }
            if (minuto === undefined || !equipo || !jugador || !tipo_lesion) {
                return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['Se requiere minuto, equipo, jugador y tipo_lesion'] });
            }
            const resultado = await eventosCompletos_service_1.EventosCompletosService.registrarLesion({
                id_partido: id,
                id_arbitro,
                minuto,
                equipo,
                jugador,
                tipo_lesion,
                zona_afectada,
                requirio_atencion_medica: requirio_atencion_medica || false,
                abandono_partido: abandono_partido || false,
                descripcion
            });
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            return res.status(500).json({ success: false, message: 'Error interno', errors: [error.message] });
        }
    }
    // ============================================
    // POST /api/partidos/:id/conducta-entrenador
    // ============================================
    static async registrarConductaEntrenador(req, res) {
        try {
            const { id } = req.params;
            const { minuto, equipo, entrenador, tipo_conducta, descripcion, sancion_aplicada } = req.body;
            const id_arbitro = req.user?.id || req.body.id_arbitro;
            if (!id_arbitro) {
                return res.status(401).json({ success: false, message: 'No autorizado', errors: ['No se encontró ID de árbitro'] });
            }
            if (minuto === undefined || !equipo || !entrenador || !tipo_conducta || !descripcion) {
                return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['Se requiere minuto, equipo, entrenador, tipo_conducta y descripcion'] });
            }
            const resultado = await eventosCompletos_service_1.EventosCompletosService.registrarConductaEntrenador({
                id_partido: id,
                id_arbitro,
                minuto,
                equipo,
                entrenador,
                tipo_conducta,
                descripcion,
                sancion_aplicada
            });
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            return res.status(500).json({ success: false, message: 'Error interno', errors: [error.message] });
        }
    }
    // ============================================
    // POST /api/partidos/:id/tiempo-extra
    // ============================================
    static async registrarTiempoExtra(req, res) {
        try {
            const { id } = req.params;
            const { periodo, minutos_adicionados, motivo } = req.body;
            const id_arbitro = req.user?.id || req.body.id_arbitro;
            if (!id_arbitro) {
                return res.status(401).json({ success: false, message: 'No autorizado', errors: ['No se encontró ID de árbitro'] });
            }
            if (!periodo || !minutos_adicionados || !motivo) {
                return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['Se requiere periodo, minutos_adicionados y motivo'] });
            }
            const resultado = await eventosCompletos_service_1.EventosCompletosService.registrarTiempoExtra({
                id_partido: id,
                id_arbitro,
                periodo,
                minutos_adicionados,
                motivo
            });
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            return res.status(500).json({ success: false, message: 'Error interno', errors: [error.message] });
        }
    }
    // ============================================
    // POST /api/partidos/:id/incidencia
    // ============================================
    static async registrarIncidencia(req, res) {
        try {
            const { id } = req.params;
            const { minuto, tipo_incidencia, descripcion, afecta_desarrollo, accion_tomada } = req.body;
            const id_arbitro = req.user?.id || req.body.id_arbitro;
            if (!id_arbitro) {
                return res.status(401).json({ success: false, message: 'No autorizado', errors: ['No se encontró ID de árbitro'] });
            }
            if (minuto === undefined || !tipo_incidencia || !descripcion) {
                return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['Se requiere minuto, tipo_incidencia y descripcion'] });
            }
            const resultado = await eventosCompletos_service_1.EventosCompletosService.registrarIncidencia({
                id_partido: id,
                id_arbitro,
                minuto,
                tipo_incidencia,
                descripcion,
                afecta_desarrollo: afecta_desarrollo || false,
                accion_tomada
            });
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            return res.status(500).json({ success: false, message: 'Error interno', errors: [error.message] });
        }
    }
    // ============================================
    // POST /api/partidos/:id/participantes
    // ============================================
    static async registrarParticipantes(req, res) {
        try {
            const { id } = req.params;
            const { equipo, titulares, suplentes, entrenador } = req.body;
            const id_arbitro = req.user?.id || req.body.id_arbitro;
            if (!id_arbitro) {
                return res.status(401).json({ success: false, message: 'No autorizado', errors: ['No se encontró ID de árbitro'] });
            }
            if (!equipo || !titulares || !Array.isArray(titulares)) {
                return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['Se requiere equipo y titulares (array)'] });
            }
            const resultado = await eventosCompletos_service_1.EventosCompletosService.registrarParticipantes({
                id_partido: id,
                id_arbitro,
                equipo,
                titulares,
                suplentes: suplentes || [],
                entrenador
            });
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            return res.status(500).json({ success: false, message: 'Error interno', errors: [error.message] });
        }
    }
    // ============================================
    // GET /api/partidos/:id/eventos
    // ============================================
    static async obtenerEventos(req, res) {
        try {
            const { id } = req.params;
            const { tipo, equipo } = req.query;
            const filtro = {};
            if (tipo)
                filtro.tipo = tipo;
            if (equipo)
                filtro.equipo = equipo;
            const resultado = await eventosCompletos_service_1.EventosCompletosService.obtenerEventos(id, filtro);
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            return res.status(500).json({ success: false, message: 'Error interno', errors: [error.message] });
        }
    }
    // ============================================
    // POST /api/partidos/:id/actualizar-estadisticas
    // ============================================
    static async actualizarEstadisticas(req, res) {
        try {
            const { id } = req.params;
            const resultado = await eventosCompletos_service_1.EventosCompletosService.actualizarEstadisticasEquipos(id);
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            return res.status(500).json({ success: false, message: 'Error interno', errors: [error.message] });
        }
    }
    // ============================================
    // GET /api/ligas/:id/tabla-posiciones
    // ============================================
    static async obtenerTablaPosiciones(req, res) {
        try {
            const { id } = req.params;
            const resultado = await eventosCompletos_service_1.EventosCompletosService.obtenerTablaPosiciones(id);
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            return res.status(500).json({ success: false, message: 'Error interno', errors: [error.message] });
        }
    }
    // PATCH /api/partidos/:id/evento/:indexEvento/minuto
    static async actualizarMinutoEvento(req, res) {
        try {
            const { id, indexEvento } = req.params;
            const { nuevo_minuto } = req.body;
            const id_arbitro = req.user?.id || req.body.id_arbitro;
            if (!id_arbitro) {
                return res.status(401).json({ success: false, message: 'No autorizado' });
            }
            if (nuevo_minuto === undefined) {
                return res.status(400).json({ success: false, message: 'Se requiere nuevo_minuto' });
            }
            const resultado = await eventosCompletos_service_1.EventosCompletosService.actualizarMinutoEvento(id, id_arbitro, parseInt(indexEvento), nuevo_minuto);
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            return res.status(500).json({ success: false, message: 'Error interno', errors: [error.message] });
        }
    }
    // DELETE /api/partidos/:id/evento/:indexEvento/:idArbitro
    static async eliminarEvento(req, res) {
        try {
            const { id, indexEvento, idArbitro } = req.params;
            if (!idArbitro) {
                return res.status(401).json({ success: false, message: 'No autorizado' });
            }
            const resultado = await eventosCompletos_service_1.EventosCompletosService.eliminarEvento(id, idArbitro, parseInt(indexEvento));
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            console.log(error);
            return res.status(500).json({ success: false, message: 'Error interno', errors: [error.message] });
        }
    }
}
exports.EventosCompletosController = EventosCompletosController;
