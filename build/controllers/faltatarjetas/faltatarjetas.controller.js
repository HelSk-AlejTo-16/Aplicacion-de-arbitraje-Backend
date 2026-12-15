"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FaltasTarjetasController = void 0;
const faltasTarjetas_service_1 = require("../../services/eventoPartido/faltasTarjetas.service");
class FaltasTarjetasController {
    // ============================================
    // POST /api/partidos/:id/falta
    // Body: minuto, equipo_infractor, jugador_infractor,
    //       codigo_tipo_falta, jugador_afectado?, descripcion?
    //       tarjeta?: { tipo: 'amarilla' | 'roja' }
    // ============================================
    static async registrarFalta(req, res) {
        try {
            const { id } = req.params;
            const { minuto, equipo_infractor, jugador_infractor, jugador_afectado, codigo_tipo_falta, descripcion, tarjeta } = req.body;
            const id_arbitro = req.user?.id || req.body.id_arbitro;
            if (!id_arbitro) {
                return res.status(401).json({ success: false, message: 'No autorizado', errors: ['No se encontró ID de árbitro'] });
            }
            if (minuto === undefined || minuto === null) {
                return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['El minuto es requerido'] });
            }
            if (!equipo_infractor || !['local', 'visitante'].includes(equipo_infractor)) {
                return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['El equipo_infractor debe ser "local" o "visitante"'] });
            }
            if (!jugador_infractor?.id_jugador || !jugador_infractor?.nombre) {
                return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['Los datos del jugador infractor son requeridos (id_jugador, nombre, numero)'] });
            }
            if (!codigo_tipo_falta) {
                return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['El codigo_tipo_falta es requerido'] });
            }
            // Validar tarjeta si viene: solo necesita tipo
            if (tarjeta && (!tarjeta.tipo || !['amarilla', 'roja'].includes(tarjeta.tipo))) {
                return res.status(400).json({ success: false, message: 'Datos inválidos', errors: ['El tipo de tarjeta debe ser "amarilla" o "roja"'] });
            }
            const resultado = await faltasTarjetas_service_1.FaltasTarjetasService.registrarFalta({
                id_partido: id,
                id_arbitro,
                minuto,
                equipo_infractor,
                jugador_infractor,
                jugador_afectado,
                codigo_tipo_falta,
                descripcion,
                tarjeta
            });
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            console.error('Error en registrarFalta:', error);
            return res.status(500).json({ success: false, message: 'Error interno del servidor', errors: [error.message] });
        }
    }
    // ============================================
    // POST /api/partidos/:id/tarjeta
    // Body: minuto, equipo, persona, tipo_tarjeta, codigo_tipo_falta
    // ============================================
    static async registrarTarjetaDirecta(req, res) {
        try {
            const { id } = req.params;
            const { minuto, equipo, persona, tipo_tarjeta, codigo_tipo_falta } = req.body;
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
            if (!tipo_tarjeta || !['amarilla', 'roja'].includes(tipo_tarjeta)) {
                return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['El tipo_tarjeta debe ser "amarilla" o "roja"'] });
            }
            if (!codigo_tipo_falta) {
                return res.status(400).json({ success: false, message: 'Datos incompletos', errors: ['El codigo_tipo_falta es requerido'] });
            }
            const resultado = await faltasTarjetas_service_1.FaltasTarjetasService.registrarTarjetaDirecta({
                id_partido: id,
                id_arbitro,
                minuto,
                equipo,
                persona,
                tipo_tarjeta,
                codigo_tipo_falta
            });
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            console.error('Error en registrarTarjetaDirecta:', error);
            return res.status(500).json({ success: false, message: 'Error interno del servidor', errors: [error.message] });
        }
    }
    // ============================================
    // GET /api/partidos/:id/faltas
    // ============================================
    static async obtenerFaltas(req, res) {
        try {
            const { id } = req.params;
            const resultado = await faltasTarjetas_service_1.FaltasTarjetasService.obtenerFaltas(id);
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            console.error('Error en obtenerFaltas:', error);
            return res.status(500).json({ success: false, message: 'Error interno del servidor', errors: [error.message] });
        }
    }
    // ============================================
    // GET /api/partidos/:id/tarjetas
    // ============================================
    static async obtenerTarjetas(req, res) {
        try {
            const { id } = req.params;
            const resultado = await faltasTarjetas_service_1.FaltasTarjetasService.obtenerTarjetas(id);
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            console.error('Error en obtenerTarjetas:', error);
            return res.status(500).json({ success: false, message: 'Error interno del servidor', errors: [error.message] });
        }
    }
    // ============================================
    // GET /api/catalogos/faltas
    // ============================================
    static async obtenerCatalogoFaltas(req, res) {
        try {
            const resultado = await faltasTarjetas_service_1.FaltasTarjetasService.obtenerCatalogoFaltas();
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            console.error('Error en obtenerCatalogoFaltas:', error);
            return res.status(500).json({ success: false, message: 'Error interno del servidor', errors: [error.message] });
        }
    }
    static async obtenerCatalogoTarjetas(req, res) {
        try {
            const { tipo } = req.query;
            let tipoTarjeta;
            if (tipo === 'amarilla' || tipo === 'roja') {
                tipoTarjeta = tipo;
            }
            const resultado = await faltasTarjetas_service_1.FaltasTarjetasService.obtenerCatalogoTarjetas(tipoTarjeta);
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            console.error('Error en obtenerCatalogoTarjetas:', error);
            return res.status(500).json({
                success: false,
                message: 'Error interno del servidor',
                errors: [error.message]
            });
        }
    }
}
exports.FaltasTarjetasController = FaltasTarjetasController;
