"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FaltasTarjetasController = void 0;
const faltasTarjetas_service_1 = require("../../services/eventoPartido/faltasTarjetas.service");
class FaltasTarjetasController {
    // ============================================
    // POST /api/partidos/:id/falta
    // Registrar una falta (con tarjeta opcional)
    // ============================================
    static async registrarFalta(req, res) {
        try {
            console.log('🔵 [CONTROLADOR FALTAS] Iniciando registro de falta');
            console.log('📦 Parámetros recibidos:', req.params);
            console.log('📋 Body recibido:', JSON.stringify(req.body, null, 2));
            const { id } = req.params;
            const { minuto, equipo_infractor, jugador_infractor, jugador_afectado, codigo_tipo_falta, descripcion, tarjeta } = req.body;
            console.log('🎯 ID partido:', id);
            console.log('⏰ Minuto:', minuto);
            console.log('⚠️  Equipo infractor:', equipo_infractor);
            console.log('👤 Jugador infractor:', jugador_infractor);
            console.log('🤕 Jugador afectado:', jugador_afectado);
            console.log('📋 Código tipo falta:', codigo_tipo_falta);
            console.log('📝 Descripción:', descripcion);
            console.log('🟡 Tarjeta:', tarjeta);
            // Obtener ID del árbitro del token o del body
            const id_arbitro = req.user?.id || req.body.id_arbitro;
            console.log('👨‍⚖️  ID árbitro:', id_arbitro);
            console.log('👤 Usuario del token:', req.user ? 'Sí' : 'No');
            // Validaciones básicas
            if (!id_arbitro) {
                console.warn('⚠️  Error: No se encontró ID de árbitro');
                console.warn('🔍 Revisa: req.user.id:', req.user?.id);
                console.warn('🔍 Revisa: req.body.id_arbitro:', req.body.id_arbitro);
                return res.status(401).json({
                    success: false,
                    message: 'No autorizado',
                    errors: ['No se encontró ID de árbitro']
                });
            }
            if (minuto === undefined || minuto === null) {
                console.warn('⚠️  Error: Minuto no proporcionado');
                console.warn('🔍 Minuto recibido:', minuto);
                return res.status(400).json({
                    success: false,
                    message: 'Datos incompletos',
                    errors: ['El minuto es requerido']
                });
            }
            if (!equipo_infractor || !['local', 'visitante'].includes(equipo_infractor)) {
                console.warn(`⚠️  Error: Equipo infractor inválido: ${equipo_infractor}`);
                console.warn('🔍 Equipo recibido:', equipo_infractor);
                console.warn('🔍 Valores permitidos: "local", "visitante"');
                return res.status(400).json({
                    success: false,
                    message: 'Datos incompletos',
                    errors: ['El equipo_infractor debe ser "local" o "visitante"']
                });
            }
            if (!jugador_infractor || !jugador_infractor.id_jugador || !jugador_infractor.nombre) {
                console.warn('⚠️  Error: Datos de jugador infractor incompletos');
                console.warn('🔍 Jugador infractor recibido:', jugador_infractor);
                console.warn('🔍 Campos requeridos: id_jugador, nombre');
                return res.status(400).json({
                    success: false,
                    message: 'Datos incompletos',
                    errors: ['Los datos del jugador infractor son requeridos (id_jugador, nombre)']
                });
            }
            // Validar que tenga número si viene
            if (jugador_infractor.numero === undefined) {
                console.warn('⚠️  Advertencia: Jugador infractor sin número');
            }
            if (!codigo_tipo_falta) {
                console.warn('⚠️  Error: Código tipo falta no proporcionado');
                console.warn('🔍 Código recibido:', codigo_tipo_falta);
                return res.status(400).json({
                    success: false,
                    message: 'Datos incompletos',
                    errors: ['El codigo_tipo_falta es requerido']
                });
            }
            // Validar tarjeta si viene
            if (tarjeta) {
                console.log('🟡 Validando datos de tarjeta:', tarjeta);
                if (!tarjeta.tipo || !['amarilla', 'roja', 'sin_tarjeta'].includes(tarjeta.tipo)) {
                    console.warn('⚠️  Error: Tipo de tarjeta inválido');
                    console.warn('🔍 Tipo recibido:', tarjeta.tipo);
                    console.warn('🔍 Valores permitidos: "amarilla", "roja"');
                    return res.status(400).json({
                        success: false,
                        message: 'Datos de tarjeta incompletos',
                        errors: ['El tipo de tarjeta debe ser "amarilla" o "roja"']
                    });
                }
                // if (!tarjeta.codigo_motivo) {
                //   console.warn('⚠️  Error: Código motivo de tarjeta no proporcionado');
                //   console.warn('🔍 Tarjeta completa:', tarjeta);
                //   return res.status(400).json({
                //     success: false,
                //     message: 'Datos de tarjeta incompletos',
                //     errors: ['El codigo_motivo de la tarjeta es requerido']
                //   });
                // }
                console.log('✅ Validación de tarjeta completada');
            }
            else {
                console.log('ℹ️  No se recibió tarjeta (falta sin tarjeta)');
            }
            console.log('✅ Todas las validaciones del controlador pasadas');
            console.log('🔄 Llamando a FaltasTarjetasService.registrarFalta...');
            // Preparar datos para el servicio
            const datosFalta = {
                id_partido: id,
                id_arbitro,
                minuto,
                equipo_infractor,
                jugador_infractor,
                jugador_afectado,
                codigo_tipo_falta,
                descripcion,
                tarjeta
            };
            console.log('📨 Datos enviados al servicio:', JSON.stringify(datosFalta, null, 2));
            const resultado = await faltasTarjetas_service_1.FaltasTarjetasService.registrarFalta(datosFalta);
            console.log('🎯 Resultado del servicio:', {
                success: resultado.success,
                message: resultado.message,
                errors: resultado.errors,
                evento: resultado.evento ? 'Sí' : 'No'
            });
            if (!resultado.success) {
                console.warn('❌ Servicio retornó error:', resultado.errors);
                console.warn('🔍 Mensaje del servicio:', resultado.message);
            }
            else {
                console.log('✅ Falta registrada exitosamente');
                console.log('📊 Resultado:', {
                    evento_id: resultado.evento?._id,
                    jugador: resultado.evento?.jugador_infractor?.nombre,
                    tipo: resultado.evento?.tipo
                });
            }
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            console.error('💥 ERROR en registrarFalta:');
            console.error('📝 Mensaje:', error.message);
            console.error('🔍 Stack trace:', error.stack);
            console.error('📌 Error completo:', error);
            return res.status(500).json({
                success: false,
                message: 'Error interno del servidor',
                errors: [error.message]
            });
        }
    }
    // ============================================
    // POST /api/partidos/:id/tarjeta
    // Registrar una tarjeta directa (sin falta)
    // ============================================
    static async registrarTarjeta(req, res) {
        try {
            const { id } = req.params;
            const { minuto, equipo, persona, tipo_tarjeta, codigo_motivo, descripcion } = req.body;
            const id_arbitro = req.user?.id || req.body.id_arbitro;
            // Validaciones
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
            if (!persona || !persona.id || !persona.nombre || !persona.tipo) {
                return res.status(400).json({
                    success: false,
                    message: 'Datos incompletos',
                    errors: ['Los datos de la persona son requeridos (id, nombre, tipo)']
                });
            }
            if (!['jugador', 'entrenador'].includes(persona.tipo)) {
                return res.status(400).json({
                    success: false,
                    message: 'Datos inválidos',
                    errors: ['El tipo de persona debe ser "jugador" o "entrenador"']
                });
            }
            if (!tipo_tarjeta || !['amarilla', 'roja'].includes(tipo_tarjeta)) {
                return res.status(400).json({
                    success: false,
                    message: 'Datos incompletos',
                    errors: ['El tipo_tarjeta debe ser "amarilla" o "roja"']
                });
            }
            if (!codigo_motivo) {
                return res.status(400).json({
                    success: false,
                    message: 'Datos incompletos',
                    errors: ['El codigo_motivo es requerido']
                });
            }
            const resultado = await faltasTarjetas_service_1.FaltasTarjetasService.registrarTarjetaDirecta({
                id_partido: id,
                id_arbitro,
                minuto,
                equipo,
                persona,
                tipo_tarjeta,
                codigo_motivo,
                descripcion
            });
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            console.error('Error en registrarTarjeta:', error);
            return res.status(500).json({
                success: false,
                message: 'Error interno del servidor',
                errors: [error.message]
            });
        }
    }
    // ============================================
    // GET /api/partidos/:id/faltas
    // Obtener todas las faltas de un partido
    // ============================================
    static async obtenerFaltas(req, res) {
        try {
            const { id } = req.params;
            const resultado = await faltasTarjetas_service_1.FaltasTarjetasService.obtenerFaltas(id);
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            console.error('Error en obtenerFaltas:', error);
            return res.status(500).json({
                success: false,
                message: 'Error interno del servidor',
                errors: [error.message]
            });
        }
    }
    // ============================================
    // GET /api/partidos/:id/tarjetas
    // Obtener todas las tarjetas de un partido
    // ============================================
    static async obtenerTarjetas(req, res) {
        try {
            const { id } = req.params;
            const resultado = await faltasTarjetas_service_1.FaltasTarjetasService.obtenerTarjetas(id);
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            console.error('Error en obtenerTarjetas:', error);
            return res.status(500).json({
                success: false,
                message: 'Error interno del servidor',
                errors: [error.message]
            });
        }
    }
    // ============================================
    // GET /api/catalogos/faltas
    // Obtener catálogo de tipos de falta
    // ============================================
    static async obtenerCatalogoFaltas(req, res) {
        try {
            const resultado = await faltasTarjetas_service_1.FaltasTarjetasService.obtenerCatalogoFaltas();
            return res.status(resultado.success ? 200 : 400).json(resultado);
        }
        catch (error) {
            console.error('Error en obtenerCatalogoFaltas:', error);
            return res.status(500).json({
                success: false,
                message: 'Error interno del servidor',
                errors: [error.message]
            });
        }
    }
    // ============================================
    // GET /api/catalogos/tarjetas
    // Obtener catálogo de motivos de tarjeta
    // ============================================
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
