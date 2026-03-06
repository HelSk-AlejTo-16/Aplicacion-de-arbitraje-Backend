"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IncidentesController = void 0;
const incidentes_service_1 = require("../../services/eventoPartido/incidentes.service");
class IncidentesController {
    // ============================================
    // POST /api/partidos/:id/incidente
    // Body: minuto, equipo, persona, codigo_incidente, descripcion?
    // Genera automáticamente una Sancion
    // ============================================
    static async registrarIncidente(req, res) {
        try {
            const { id } = req.params;
            const { minuto, equipo, persona, codigo_incidente, descripcion } = req.body;
            const id_arbitro = req.user?.id || req.body.id_arbitro;
            if (!id_arbitro) {
                return res.status(401).json({ success: false, message: 'No autorizado', errors: ['No se encontró ID de árbitro'] });
            }
            if (minuto === undefined || minuto === null) {
                return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['El minuto es requerido'] });
            }
            if (!equipo || !['local', 'visitante'].includes(equipo)) {
                return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['El equipo debe ser "local" o "visitante"'] });
            }
            if (!persona?.id || !persona?.nombre || !persona?.tipo) {
                return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['Los datos de la persona son requeridos (id, nombre, tipo)'] });
            }
            if (!['jugador', 'entrenador'].includes(persona.tipo)) {
                return res.status(400).json({ success: false, message: 'Datos inválidos', errors: ['El tipo de persona debe ser "jugador" o "entrenador"'] });
            }
            if (!codigo_incidente) {
                return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['El codigo_incidente es requerido'] });
            }
            const resultado = await incidentes_service_1.IncidentesService.registrarIncidente({
                id_partido: id,
                id_arbitro,
                minuto,
                equipo,
                persona,
                codigo_incidente,
                descripcion
            });
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            console.error('Error en registrarIncidente:', error);
            return res.status(500).json({ success: false, message: 'Error interno del servidor', errors: [error.message] });
        }
    }
    // ============================================
    // GET /api/partidos/:id/incidentes
    // ============================================
    static async obtenerIncidentes(req, res) {
        try {
            const { id } = req.params;
            const resultado = await incidentes_service_1.IncidentesService.obtenerIncidentes(id);
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            console.error('Error en obtenerIncidentes:', error);
            return res.status(500).json({ success: false, message: 'Error interno del servidor', errors: [error.message] });
        }
    }
    // ============================================
    // GET /api/catalogos/incidentes
    // Query param opcional: aplica_a = 'jugador' | 'entrenador'
    // ============================================
    static async obtenerCatalogoIncidentes(req, res) {
        try {
            const { aplica_a } = req.query;
            if (aplica_a && !['jugador', 'entrenador'].includes(aplica_a)) {
                return res.status(400).json({ success: false, message: 'Parámetro inválido', errors: ['aplica_a debe ser "jugador" o "entrenador"'] });
            }
            const resultado = await incidentes_service_1.IncidentesService.obtenerCatalogoIncidentes(aplica_a);
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            console.error('Error en obtenerCatalogoIncidentes:', error);
            return res.status(500).json({ success: false, message: 'Error interno del servidor', errors: [error.message] });
        }
    }
}
exports.IncidentesController = IncidentesController;
