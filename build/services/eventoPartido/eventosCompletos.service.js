"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.EventosCompletosService = void 0;
// services/partidos/eventosCompletos.service.ts
const Partido_1 = __importDefault(require("../../models/BD/Partido"));
const Equipo_1 = __importDefault(require("../../models/BD/Equipo"));
const Liga_1 = __importDefault(require("../../models/BD/Liga"));
const EstadisticasLiga_1 = __importDefault(require("../../models/BD/relation/EstadisticasLiga"));
const mongoose_1 = require("mongoose");
// ============================================
// SERVICIO DE EVENTOS COMPLETOS
// ============================================
class EventosCompletosService {
    // ============================================
    // REGISTRAR CAMBIO DE JUGADOR
    // ============================================
    static async registrarCambio(dto) {
        try {
            // Validaciones básicas
            if (!mongoose_1.Types.ObjectId.isValid(dto.id_partido)) {
                return { success: false, message: 'ID de partido inválido', errors: ['ID no válido'] };
            }
            const partido = await Partido_1.default.findById(dto.id_partido);
            if (!partido) {
                return { success: false, message: 'Partido no encontrado', errors: ['No existe el partido'] };
            }
            // Validar estado
            const estadosPermitidos = ['en_juego', 'finalizado'];
            if (!estadosPermitidos.includes(partido.estado)) {
                return {
                    success: false,
                    message: 'No se pueden registrar cambios en este momento',
                    errors: [`Estado actual: ${partido.estado}`]
                };
            }
            if (partido.acta_cerrada) {
                return { success: false, message: 'El acta está cerrada', errors: ['No se pueden modificar eventos'] };
            }
            // Validar árbitro
            if (partido.arbitraje.id_arbitro_principal.toString() !== dto.id_arbitro) {
                return { success: false, message: 'No autorizado', errors: ['Solo el árbitro principal puede registrar cambios'] };
            }
            // Validar minuto
            if (dto.minuto < 0 || dto.minuto > 130) {
                return { success: false, message: 'Minuto inválido', errors: ['El minuto debe estar entre 0 y 130'] };
            }
            // Crear evento
            const ahora = new Date();
            const horaEvento = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
            const eventoCambio = {
                tipo: 'cambio',
                minuto: dto.minuto,
                hora: horaEvento,
                equipo: dto.equipo,
                jugador: {
                    id_jugador: new mongoose_1.Types.ObjectId(dto.jugador_sale.id_jugador),
                    nombre: dto.jugador_sale.nombre,
                    numero: dto.jugador_sale.numero
                },
                datos_adicionales: {
                    jugador_entrante_id: new mongoose_1.Types.ObjectId(dto.jugador_entra.id_jugador),
                    jugador_entrante_nombre: dto.jugador_entra.nombre,
                    jugador_entrante_numero: dto.jugador_entra.numero,
                    motivo_cambio: dto.motivo || 'tactico',
                    descripcion: dto.descripcion || `Cambio: Sale ${dto.jugador_sale.nombre}, Entra ${dto.jugador_entra.nombre}`
                }
            };
            partido.eventos.push(eventoCambio);
            // Incrementar versión
            if (partido.metadata) {
                partido.metadata.version_acta = (partido.metadata.version_acta || 1) + 1;
            }
            await partido.save();
            return {
                success: true,
                message: 'Cambio registrado exitosamente',
                partido,
                evento: eventoCambio
            };
        }
        catch (error) {
            console.error('Error al registrar cambio:', error);
            return { success: false, message: 'Error interno del servidor', errors: [error instanceof Error ? error.message : 'Error desconocido'] };
        }
    }
    // ============================================
    // REGISTRAR LESIÓN
    // ============================================
    static async registrarLesion(dto) {
        try {
            if (!mongoose_1.Types.ObjectId.isValid(dto.id_partido)) {
                return { success: false, message: 'ID de partido inválido', errors: ['ID no válido'] };
            }
            const partido = await Partido_1.default.findById(dto.id_partido);
            if (!partido) {
                return { success: false, message: 'Partido no encontrado', errors: ['No existe el partido'] };
            }
            const estadosPermitidos = ['en_juego', 'finalizado'];
            if (!estadosPermitidos.includes(partido.estado)) {
                return { success: false, message: 'No se pueden registrar lesiones en este momento', errors: [`Estado actual: ${partido.estado}`] };
            }
            if (partido.acta_cerrada) {
                return { success: false, message: 'El acta está cerrada', errors: ['No se pueden modificar eventos'] };
            }
            if (partido.arbitraje.id_arbitro_principal.toString() !== dto.id_arbitro) {
                return { success: false, message: 'No autorizado', errors: ['Solo el árbitro principal puede registrar lesiones'] };
            }
            const ahora = new Date();
            const horaEvento = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
            const eventoLesion = {
                tipo: 'incidencia',
                minuto: dto.minuto,
                hora: horaEvento,
                equipo: dto.equipo,
                jugador: {
                    id_jugador: new mongoose_1.Types.ObjectId(dto.jugador.id_jugador),
                    nombre: dto.jugador.nombre,
                    numero: dto.jugador.numero
                },
                datos_adicionales: {
                    subtipo: 'lesion',
                    tipo_lesion: dto.tipo_lesion,
                    zona_afectada: dto.zona_afectada || 'no especificada',
                    requirio_atencion_medica: dto.requirio_atencion_medica,
                    abandono_partido: dto.abandono_partido,
                    descripcion: dto.descripcion || `Lesión: ${dto.tipo_lesion}`
                }
            };
            partido.eventos.push(eventoLesion);
            if (partido.metadata) {
                partido.metadata.version_acta = (partido.metadata.version_acta || 1) + 1;
            }
            await partido.save();
            return {
                success: true,
                message: 'Lesión registrada exitosamente',
                partido,
                evento: eventoLesion
            };
        }
        catch (error) {
            console.error('Error al registrar lesión:', error);
            return { success: false, message: 'Error interno del servidor', errors: [error instanceof Error ? error.message : 'Error desconocido'] };
        }
    }
    // ============================================
    // REGISTRAR CONDUCTA DE ENTRENADOR
    // ============================================
    static async registrarConductaEntrenador(dto) {
        try {
            if (!mongoose_1.Types.ObjectId.isValid(dto.id_partido)) {
                return { success: false, message: 'ID de partido inválido', errors: ['ID no válido'] };
            }
            const partido = await Partido_1.default.findById(dto.id_partido);
            if (!partido) {
                return { success: false, message: 'Partido no encontrado', errors: ['No existe el partido'] };
            }
            const estadosPermitidos = ['en_juego', 'finalizado'];
            if (!estadosPermitidos.includes(partido.estado)) {
                return { success: false, message: 'No se pueden registrar incidencias en este momento', errors: [`Estado actual: ${partido.estado}`] };
            }
            if (partido.acta_cerrada) {
                return { success: false, message: 'El acta está cerrada', errors: ['No se pueden modificar eventos'] };
            }
            if (partido.arbitraje.id_arbitro_principal.toString() !== dto.id_arbitro) {
                return { success: false, message: 'No autorizado', errors: ['Solo el árbitro principal puede registrar conductas'] };
            }
            const ahora = new Date();
            const horaEvento = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
            const eventoConducta = {
                tipo: 'incidencia',
                minuto: dto.minuto,
                hora: horaEvento,
                equipo: dto.equipo,
                jugador: {
                    id_jugador: new mongoose_1.Types.ObjectId(dto.entrenador.id),
                    nombre: dto.entrenador.nombre,
                    numero: 0 // Entrenador no tiene número
                },
                datos_adicionales: {
                    subtipo: 'conducta_entrenador',
                    es_entrenador: true,
                    tipo_conducta: dto.tipo_conducta,
                    descripcion: dto.descripcion
                }
            };
            // Si hay sanción, agregarla
            if (dto.sancion_aplicada) {
                eventoConducta.datos_adicionales.sancion_tipo = dto.sancion_aplicada.tipo;
                eventoConducta.datos_adicionales.sancion_descripcion = dto.sancion_aplicada.descripcion;
                // Si es tarjeta, crear evento adicional
                if (dto.sancion_aplicada.tipo === 'tarjeta_amarilla' || dto.sancion_aplicada.tipo === 'tarjeta_roja') {
                    const eventoTarjeta = {
                        tipo: dto.sancion_aplicada.tipo,
                        minuto: dto.minuto,
                        hora: horaEvento,
                        equipo: dto.equipo,
                        jugador: {
                            id_jugador: new mongoose_1.Types.ObjectId(dto.entrenador.id),
                            nombre: dto.entrenador.nombre,
                            numero: 0
                        },
                        datos_adicionales: {
                            tarjeta_tipo: dto.sancion_aplicada.tipo === 'tarjeta_amarilla' ? 'amonestacion' : 'expulsion',
                            motivo_tarjeta: 'CONDUCTA_ENTRENADOR',
                            motivo_tarjeta_nombre: `Conducta: ${dto.tipo_conducta}`,
                            es_entrenador: true,
                            descripcion: dto.descripcion
                        }
                    };
                    partido.eventos.push(eventoTarjeta);
                }
            }
            partido.eventos.push(eventoConducta);
            if (partido.metadata) {
                partido.metadata.version_acta = (partido.metadata.version_acta || 1) + 1;
            }
            await partido.save();
            return {
                success: true,
                message: 'Conducta de entrenador registrada exitosamente',
                partido,
                evento: eventoConducta
            };
        }
        catch (error) {
            console.error('Error al registrar conducta:', error);
            return { success: false, message: 'Error interno del servidor', errors: [error instanceof Error ? error.message : 'Error desconocido'] };
        }
    }
    // ============================================
    // REGISTRAR TIEMPO EXTRA/ADICIONAL
    // ============================================
    static async registrarTiempoExtra(dto) {
        try {
            if (!mongoose_1.Types.ObjectId.isValid(dto.id_partido)) {
                return { success: false, message: 'ID de partido inválido', errors: ['ID no válido'] };
            }
            const partido = await Partido_1.default.findById(dto.id_partido);
            if (!partido) {
                return { success: false, message: 'Partido no encontrado', errors: ['No existe el partido'] };
            }
            const estadosPermitidos = ['en_juego', 'finalizado'];
            if (!estadosPermitidos.includes(partido.estado)) {
                return { success: false, message: 'No se puede registrar tiempo extra en este momento', errors: [`Estado actual: ${partido.estado}`] };
            }
            if (partido.acta_cerrada) {
                return { success: false, message: 'El acta está cerrada', errors: ['No se pueden modificar eventos'] };
            }
            if (partido.arbitraje.id_arbitro_principal.toString() !== dto.id_arbitro) {
                return { success: false, message: 'No autorizado', errors: ['Solo el árbitro principal puede registrar tiempo extra'] };
            }
            const ahora = new Date();
            const horaEvento = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
            // Determinar minuto según periodo
            let minuto = 45;
            if (dto.periodo === 'segundo_tiempo')
                minuto = 90;
            if (dto.periodo === 'tiempo_extra_1')
                minuto = 105;
            if (dto.periodo === 'tiempo_extra_2')
                minuto = 120;
            const eventoTiempo = {
                tipo: 'otro',
                minuto: minuto,
                hora: horaEvento,
                equipo: 'local', // No aplica realmente
                jugador: {
                    id_jugador: new mongoose_1.Types.ObjectId(dto.id_arbitro),
                    nombre: 'Árbitro',
                    numero: 0
                },
                datos_adicionales: {
                    subtipo: 'tiempo_adicional',
                    periodo: dto.periodo,
                    minutos_adicionados: dto.minutos_adicionados,
                    motivo: dto.motivo,
                    descripcion: `Tiempo adicional: ${dto.minutos_adicionados} minutos - ${dto.motivo}`
                }
            };
            partido.eventos.push(eventoTiempo);
            // Actualizar tiempo adicional en horarios
            if (!partido.horarios.real) {
                partido.horarios.real = {
                    tiempo_adicional: dto.minutos_adicionados
                };
            }
            else {
                partido.horarios.real.tiempo_adicional = (partido.horarios.real.tiempo_adicional || 0) + dto.minutos_adicionados;
            }
            if (partido.metadata) {
                partido.metadata.version_acta = (partido.metadata.version_acta || 1) + 1;
            }
            await partido.save();
            return {
                success: true,
                message: `Tiempo adicional de ${dto.minutos_adicionados} minutos registrado`,
                partido,
                evento: eventoTiempo
            };
        }
        catch (error) {
            console.error('Error al registrar tiempo extra:', error);
            return { success: false, message: 'Error interno del servidor', errors: [error instanceof Error ? error.message : 'Error desconocido'] };
        }
    }
    // ============================================
    // REGISTRAR INCIDENCIA GENÉRICA
    // ============================================
    static async registrarIncidencia(dto) {
        try {
            if (!mongoose_1.Types.ObjectId.isValid(dto.id_partido)) {
                return { success: false, message: 'ID de partido inválido', errors: ['ID no válido'] };
            }
            const partido = await Partido_1.default.findById(dto.id_partido);
            if (!partido) {
                return { success: false, message: 'Partido no encontrado', errors: ['No existe el partido'] };
            }
            const estadosPermitidos = ['en_juego', 'finalizado'];
            if (!estadosPermitidos.includes(partido.estado)) {
                return { success: false, message: 'No se pueden registrar incidencias en este momento', errors: [`Estado actual: ${partido.estado}`] };
            }
            if (partido.acta_cerrada) {
                return { success: false, message: 'El acta está cerrada', errors: ['No se pueden modificar eventos'] };
            }
            if (partido.arbitraje.id_arbitro_principal.toString() !== dto.id_arbitro) {
                return { success: false, message: 'No autorizado', errors: ['Solo el árbitro principal puede registrar incidencias'] };
            }
            const ahora = new Date();
            const horaEvento = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
            const eventoIncidencia = {
                tipo: 'incidencia',
                minuto: dto.minuto,
                hora: horaEvento,
                equipo: 'local', // No aplica para incidencias generales
                jugador: {
                    id_jugador: new mongoose_1.Types.ObjectId(dto.id_arbitro),
                    nombre: 'Incidencia General',
                    numero: 0
                },
                datos_adicionales: {
                    subtipo: dto.tipo_incidencia,
                    tipo_incidencia: dto.tipo_incidencia,
                    descripcion: dto.descripcion,
                    afecta_desarrollo: dto.afecta_desarrollo,
                    accion_tomada: dto.accion_tomada || 'Ninguna'
                }
            };
            partido.eventos.push(eventoIncidencia);
            if (partido.metadata) {
                partido.metadata.version_acta = (partido.metadata.version_acta || 1) + 1;
            }
            await partido.save();
            return {
                success: true,
                message: 'Incidencia registrada exitosamente',
                partido,
                evento: eventoIncidencia
            };
        }
        catch (error) {
            console.error('Error al registrar incidencia:', error);
            return { success: false, message: 'Error interno del servidor', errors: [error instanceof Error ? error.message : 'Error desconocido'] };
        }
    }
    // ============================================
    // REGISTRAR PARTICIPANTES (ALINEACIÓN)
    // ============================================
    static async registrarParticipantes(dto) {
        try {
            if (!mongoose_1.Types.ObjectId.isValid(dto.id_partido)) {
                return { success: false, message: 'ID de partido inválido', errors: ['ID no válido'] };
            }
            const partido = await Partido_1.default.findById(dto.id_partido);
            if (!partido) {
                return { success: false, message: 'Partido no encontrado', errors: ['No existe el partido'] };
            }
            // Solo se pueden registrar participantes antes de iniciar o durante el partido
            const estadosPermitidos = ['programado', 'en_juego'];
            if (!estadosPermitidos.includes(partido.estado)) {
                return { success: false, message: 'No se pueden modificar participantes en este momento', errors: [`Estado actual: ${partido.estado}`] };
            }
            if (partido.acta_cerrada) {
                return { success: false, message: 'El acta está cerrada', errors: ['No se pueden modificar participantes'] };
            }
            if (partido.arbitraje.id_arbitro_principal.toString() !== dto.id_arbitro) {
                return { success: false, message: 'No autorizado', errors: ['Solo el árbitro principal puede registrar participantes'] };
            }
            // Validar mínimo de jugadores
            if (dto.titulares.length < 7) {
                return { success: false, message: 'Alineación inválida', errors: ['Se requieren al menos 7 jugadores titulares'] };
            }
            // Validar que haya capitán
            const tieneCapitan = dto.titulares.some(j => j.es_capitan);
            if (!tieneCapitan) {
                return { success: false, message: 'Alineación inválida', errors: ['Debe haber un capitán designado'] };
            }
            // Mapear jugadores al formato del modelo
            const titularesMapeados = dto.titulares.map(j => ({
                id_jugador: new mongoose_1.Types.ObjectId(j.id_jugador),
                nombre_completo: j.nombre_completo,
                numero_camiseta: j.numero_camiseta,
                posicion: j.posicion,
                es_titular: true,
                capitán: j.es_capitan || false,
                estadisticas: {
                    goles: 0,
                    asistencias: 0,
                    minutos_jugados: 0
                }
            }));
            const suplentesMapeados = dto.suplentes.map(j => ({
                id_jugador: new mongoose_1.Types.ObjectId(j.id_jugador),
                nombre_completo: j.nombre_completo,
                numero_camiseta: j.numero_camiseta,
                posicion: j.posicion,
                es_titular: false,
                capitán: false,
                estadisticas: {
                    goles: 0,
                    asistencias: 0,
                    minutos_jugados: 0
                }
            }));
            // Actualizar equipo correspondiente
            if (dto.equipo === 'local') {
                partido.equipos.local.alineacion_titular = titularesMapeados;
                partido.equipos.local.suplentes = suplentesMapeados;
            }
            else {
                partido.equipos.visitante.alineacion_titular = titularesMapeados;
                partido.equipos.visitante.suplentes = suplentesMapeados;
            }
            // Marcar confirmación según estructura del modelo
            // confirmaciones: { arbitro_principal, capitan_local, capitan_visitante, delegado_local?, delegado_visitante? }
            if (dto.equipo === 'local') {
                partido.confirmaciones.capitan_local = true;
            }
            else {
                partido.confirmaciones.capitan_visitante = true;
            }
            if (partido.metadata) {
                partido.metadata.version_acta = (partido.metadata.version_acta || 1) + 1;
            }
            await partido.save();
            return {
                success: true,
                message: `Participantes del equipo ${dto.equipo} registrados exitosamente`,
                partido
            };
        }
        catch (error) {
            console.error('Error al registrar participantes:', error);
            return { success: false, message: 'Error interno del servidor', errors: [error instanceof Error ? error.message : 'Error desconocido'] };
        }
    }
    // ============================================
    // OBTENER TODOS LOS EVENTOS DE UN PARTIDO
    // ============================================
    static async obtenerEventos(id_partido, filtro) {
        try {
            if (!mongoose_1.Types.ObjectId.isValid(id_partido)) {
                return { success: false, message: 'ID de partido inválido', errors: ['ID no válido'] };
            }
            const partido = await Partido_1.default.findById(id_partido).select('eventos equipos.local.nombre equipos.visitante.nombre resultado');
            if (!partido) {
                return { success: false, message: 'Partido no encontrado', errors: ['No existe el partido'] };
            }
            let eventos = partido.eventos;
            // Aplicar filtros
            if (filtro?.tipo) {
                eventos = eventos.filter(e => e.tipo === filtro.tipo);
            }
            if (filtro?.equipo) {
                eventos = eventos.filter(e => e.equipo === filtro.equipo);
            }
            // Ordenar por minuto
            eventos = eventos.sort((a, b) => a.minuto - b.minuto);
            // Crear resumen
            const resumen = {
                total_eventos: eventos.length,
                goles: eventos.filter(e => e.tipo === 'gol').length,
                tarjetas_amarillas: eventos.filter(e => e.tipo === 'tarjeta_amarilla').length,
                tarjetas_rojas: eventos.filter(e => e.tipo === 'tarjeta_roja').length,
                cambios: eventos.filter(e => e.tipo === 'cambio').length,
                faltas: eventos.filter(e => e.tipo === 'falta').length,
                incidencias: eventos.filter(e => e.tipo === 'incidencia').length,
                resultado: partido.resultado
            };
            return {
                success: true,
                message: 'Eventos obtenidos exitosamente',
                eventos: eventos.map(e => ({
                    tipo: e.tipo,
                    minuto: e.minuto,
                    hora: e.hora,
                    equipo: e.equipo,
                    equipo_nombre: e.equipo === 'local' ? partido.equipos.local.nombre : partido.equipos.visitante.nombre,
                    jugador: e.jugador,
                    datos_adicionales: e.datos_adicionales
                })),
                resumen
            };
        }
        catch (error) {
            console.error('Error al obtener eventos:', error);
            return { success: false, message: 'Error interno del servidor', errors: [error instanceof Error ? error.message : 'Error desconocido'] };
        }
    }
    // ============================================
    // ACTUALIZAR ESTADÍSTICAS DE EQUIPOS AL FINALIZAR
    // ============================================
    static async actualizarEstadisticasEquipos(id_partido) {
        try {
            if (!mongoose_1.Types.ObjectId.isValid(id_partido)) {
                return { success: false, message: 'ID de partido inválido', errors: ['ID no válido'] };
            }
            const partido = await Partido_1.default.findById(id_partido);
            if (!partido) {
                return { success: false, message: 'Partido no encontrado', errors: ['No existe el partido'] };
            }
            if (partido.estado !== 'finalizado') {
                return { success: false, message: 'El partido no está finalizado', errors: ['Solo se actualizan estadísticas de partidos finalizados'] };
            }
            // Obtener liga para puntos
            const liga = await Liga_1.default.findById(partido.id_liga);
            if (!liga) {
                return { success: false, message: 'Liga no encontrada', errors: ['No se pudo obtener configuración de puntos'] };
            }
            const golesLocal = partido.resultado.goles_local;
            const golesVisitante = partido.resultado.goles_visitante;
            // Determinar resultado
            let puntosLocal = 0;
            let puntosVisitante = 0;
            let resultadoLocal;
            let resultadoVisitante;
            if (golesLocal > golesVisitante) {
                puntosLocal = liga.configuracion.puntos_por_victoria;
                puntosVisitante = liga.configuracion.puntos_por_derrota;
                resultadoLocal = 'ganado';
                resultadoVisitante = 'perdido';
            }
            else if (golesLocal < golesVisitante) {
                puntosLocal = liga.configuracion.puntos_por_derrota;
                puntosVisitante = liga.configuracion.puntos_por_victoria;
                resultadoLocal = 'perdido';
                resultadoVisitante = 'ganado';
            }
            else {
                puntosLocal = liga.configuracion.puntos_por_empate;
                puntosVisitante = liga.configuracion.puntos_por_empate;
                resultadoLocal = 'empatado';
                resultadoVisitante = 'empatado';
            }
            // Contar tarjetas
            const tarjetasAmarillasLocal = partido.eventos.filter(e => e.tipo === 'tarjeta_amarilla' && e.equipo === 'local').length;
            const tarjetasRojasLocal = partido.eventos.filter(e => e.tipo === 'tarjeta_roja' && e.equipo === 'local').length;
            const tarjetasAmarillasVisitante = partido.eventos.filter(e => e.tipo === 'tarjeta_amarilla' && e.equipo === 'visitante').length;
            const tarjetasRojasVisitante = partido.eventos.filter(e => e.tipo === 'tarjeta_roja' && e.equipo === 'visitante').length;
            // Actualizar equipo local
            await Equipo_1.default.findByIdAndUpdate(partido.equipos.local.id_equipo, {
                $inc: {
                    'estadisticas.partidos_jugados': 1,
                    [`estadisticas.partidos_${resultadoLocal}s`]: 1,
                    'estadisticas.goles_favor': golesLocal,
                    'estadisticas.goles_contra': golesVisitante,
                    'estadisticas.puntos': puntosLocal,
                    'estadisticas.disciplina.tarjetas_amarillas': tarjetasAmarillasLocal,
                    'estadisticas.disciplina.tarjetas_rojas': tarjetasRojasLocal
                }
            });
            // Actualizar equipo visitante
            await Equipo_1.default.findByIdAndUpdate(partido.equipos.visitante.id_equipo, {
                $inc: {
                    'estadisticas.partidos_jugados': 1,
                    [`estadisticas.partidos_${resultadoVisitante}s`]: 1,
                    'estadisticas.goles_favor': golesVisitante,
                    'estadisticas.goles_contra': golesLocal,
                    'estadisticas.puntos': puntosVisitante,
                    'estadisticas.disciplina.tarjetas_amarillas': tarjetasAmarillasVisitante,
                    'estadisticas.disciplina.tarjetas_rojas': tarjetasRojasVisitante
                }
            });
            // --- NUEVO: Actualizar EstadisticasLiga para el Equipo Local ---
            const equipoLocalDoc = await Equipo_1.default.findById(partido.equipos.local.id_equipo).select('clave_organizacion');
            if (equipoLocalDoc) {
                await EstadisticasLiga_1.default.findOneAndUpdate({ id_liga: partido.id_liga, id_equipo: partido.equipos.local.id_equipo }, {
                    $set: { clave_organizacion: equipoLocalDoc.clave_organizacion },
                    $inc: {
                        'estadisticas.partidos_jugados': 1,
                        [`estadisticas.partidos_${resultadoLocal}s`]: 1,
                        'estadisticas.goles_favor': golesLocal,
                        'estadisticas.goles_contra': golesVisitante,
                        'estadisticas.puntos': puntosLocal,
                        'estadisticas.disciplina.tarjetas_amarillas': tarjetasAmarillasLocal,
                        'estadisticas.disciplina.tarjetas_rojas': tarjetasRojasLocal
                    }
                }, { upsert: true, new: true });
            }
            // --- NUEVO: Actualizar EstadisticasLiga para el Equipo Visitante ---
            const equipoVisitanteDoc = await Equipo_1.default.findById(partido.equipos.visitante.id_equipo).select('clave_organizacion');
            if (equipoVisitanteDoc) {
                await EstadisticasLiga_1.default.findOneAndUpdate({ id_liga: partido.id_liga, id_equipo: partido.equipos.visitante.id_equipo }, {
                    $set: { clave_organizacion: equipoVisitanteDoc.clave_organizacion },
                    $inc: {
                        'estadisticas.partidos_jugados': 1,
                        [`estadisticas.partidos_${resultadoVisitante}s`]: 1,
                        'estadisticas.goles_favor': golesVisitante,
                        'estadisticas.goles_contra': golesLocal,
                        'estadisticas.puntos': puntosVisitante,
                        'estadisticas.disciplina.tarjetas_amarillas': tarjetasAmarillasVisitante,
                        'estadisticas.disciplina.tarjetas_rojas': tarjetasRojasVisitante
                    }
                }, { upsert: true, new: true });
            }
            return {
                success: true,
                message: 'Estadísticas de equipos actualizadas',
                partido
            };
        }
        catch (error) {
            console.error('Error al actualizar estadísticas:', error);
            return { success: false, message: 'Error interno del servidor', errors: [error instanceof Error ? error.message : 'Error desconocido'] };
        }
    }
    // ============================================
    // OBTENER TABLA DE POSICIONES (calculada)
    // ============================================
    static async obtenerTablaPosiciones(id_liga) {
        try {
            if (!mongoose_1.Types.ObjectId.isValid(id_liga)) {
                return { success: false, message: 'ID de liga inválido', errors: ['ID no válido'] };
            }
            const liga = await Liga_1.default.findById(id_liga);
            if (!liga) {
                return { success: false, message: 'Liga no encontrada', errors: ['No existe la liga'] };
            }
            // equipos_inscritos es string[] (claves de organización), no ObjectIds
            // Consultamos la tabla pivot EstadisticasLiga para obtener las estadísticas REALES de esta liga
            const estadisticasLiga = await EstadisticasLiga_1.default.find({
                id_liga: id_liga,
                clave_organizacion: { $in: liga.equipos_inscritos || [] }
            }).populate('id_equipo', 'nombre_equipo logo_equipo clave_organizacion');
            // Calcular diferencia de goles y ordenar
            const tabla = estadisticasLiga.map((est) => {
                const equipo = est.id_equipo;
                return {
                    posicion: 0,
                    id_equipo: equipo._id,
                    clave: equipo.clave_organizacion,
                    nombre: equipo.nombre_equipo,
                    logo: equipo.logo_equipo,
                    pj: est.estadisticas.partidos_jugados,
                    pg: est.estadisticas.partidos_ganados,
                    pe: est.estadisticas.partidos_empatados,
                    pp: est.estadisticas.partidos_perdidos,
                    gf: est.estadisticas.goles_favor,
                    gc: est.estadisticas.goles_contra,
                    dg: est.estadisticas.goles_favor - est.estadisticas.goles_contra,
                    pts: est.estadisticas.puntos,
                    tarjetas_amarillas: est.estadisticas.disciplina.tarjetas_amarillas,
                    tarjetas_rojas: est.estadisticas.disciplina.tarjetas_rojas
                };
            });
            // Ordenar por: puntos, diferencia de goles, goles a favor
            tabla.sort((a, b) => {
                if (b.pts !== a.pts)
                    return b.pts - a.pts;
                if (b.dg !== a.dg)
                    return b.dg - a.dg;
                return b.gf - a.gf;
            });
            // Asignar posiciones
            tabla.forEach((equipo, index) => {
                equipo.posicion = index + 1;
            });
            return {
                success: true,
                message: 'Tabla de posiciones obtenida exitosamente',
                tabla
            };
        }
        catch (error) {
            console.error('Error al obtener tabla:', error);
            return { success: false, message: 'Error interno del servidor', errors: [error instanceof Error ? error.message : 'Error desconocido'] };
        }
    }
    // ACTUALIZAR MINUTO DE EVENTO
    static async actualizarMinutoEvento(id_partido, id_arbitro, index_evento, nuevo_minuto) {
        try {
            if (!mongoose_1.Types.ObjectId.isValid(id_partido)) {
                return { success: false, message: 'ID de partido inválido', errors: ['ID no válido'] };
            }
            const partido = await Partido_1.default.findById(id_partido);
            if (!partido) {
                return { success: false, message: 'Partido no encontrado', errors: ['No existe el partido'] };
            }
            const estadosPermitidos = ['en_juego', 'finalizado'];
            if (!estadosPermitidos.includes(partido.estado)) {
                return { success: false, message: 'No se puede modificar eventos en este momento', errors: [`Estado: ${partido.estado}`] };
            }
            if (partido.acta_cerrada) {
                return { success: false, message: 'El acta está cerrada', errors: ['No se pueden modificar eventos'] };
            }
            if (partido.arbitraje.id_arbitro_principal.toString() !== id_arbitro) {
                return { success: false, message: 'No autorizado', errors: ['Solo el árbitro principal puede modificar eventos'] };
            }
            if (index_evento < 0 || index_evento >= partido.eventos.length) {
                return { success: false, message: 'Índice de evento inválido', errors: ['El índice no existe'] };
            }
            if (nuevo_minuto < 0 || nuevo_minuto > 130) {
                return { success: false, message: 'Minuto inválido', errors: ['El minuto debe estar entre 0 y 130'] };
            }
            partido.eventos[index_evento].minuto = nuevo_minuto;
            if (partido.metadata) {
                partido.metadata.version_acta = (partido.metadata.version_acta || 1) + 1;
            }
            await partido.save();
            return {
                success: true,
                message: 'Minuto actualizado exitosamente',
                partido
            };
        }
        catch (error) {
            return { success: false, message: 'Error interno', errors: [error instanceof Error ? error.message : 'Error desconocido'] };
        }
    }
    // ELIMINAR EVENTO POR ÍNDICE
    static async eliminarEvento(id_partido, id_arbitro, index_evento) {
        try {
            if (!mongoose_1.Types.ObjectId.isValid(id_partido)) {
                return { success: false, message: 'ID de partido inválido', errors: ['ID no válido'] };
            }
            const partido = await Partido_1.default.findById(id_partido);
            if (!partido) {
                return { success: false, message: 'Partido no encontrado', errors: ['No existe el partido'] };
            }
            const estadosPermitidos = ['en_juego', 'finalizado'];
            if (!estadosPermitidos.includes(partido.estado)) {
                return { success: false, message: 'No se puede eliminar eventos en este momento', errors: [`Estado: ${partido.estado}`] };
            }
            if (partido.acta_cerrada) {
                return { success: false, message: 'El acta está cerrada', errors: ['No se pueden eliminar eventos'] };
            }
            if (partido.arbitraje.id_arbitro_principal.toString() !== id_arbitro) {
                return { success: false, message: 'No autorizado', errors: ['Solo el árbitro principal puede eliminar eventos'] };
            }
            if (index_evento < 0 || index_evento >= partido.eventos.length) {
                return { success: false, message: 'Índice de evento inválido', errors: ['El índice no existe'] };
            }
            partido.eventos.splice(index_evento, 1);
            if (partido.metadata) {
                partido.metadata.version_acta = (partido.metadata.version_acta || 1) + 1;
            }
            await partido.save();
            return {
                success: true,
                message: 'Evento eliminado exitosamente',
                partido
            };
        }
        catch (error) {
            return { success: false, message: 'Error interno', errors: [error instanceof Error ? error.message : 'Error desconocido'] };
        }
    }
}
exports.EventosCompletosService = EventosCompletosService;
