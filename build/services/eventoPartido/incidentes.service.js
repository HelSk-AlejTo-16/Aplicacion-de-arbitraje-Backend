"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IncidentesService = void 0;
const Partido_1 = __importDefault(require("../../models/BD/Partido"));
const catalogoIncidente_1 = __importDefault(require("../../models/BD/catalogoIncidente"));
const Sancion_1 = __importDefault(require("../../models/BD/Sancion"));
const mongoose_1 = require("mongoose");
// ============================================
// Servicio de Incidentes
// ============================================
class IncidentesService {
    // ============================================
    // REGISTRAR INCIDENTE
    // Registra el evento en el partido y genera
    // una Sancion automáticamente
    // ============================================
    static async registrarIncidente(dto) {
        try {
            if (!mongoose_1.Types.ObjectId.isValid(dto.id_partido)) {
                return { success: false, message: 'ID de partido inválido', errors: ['El ID proporcionado no es válido'] };
            }
            const partido = await Partido_1.default.findById(dto.id_partido);
            if (!partido) {
                return { success: false, message: 'Partido no encontrado', errors: ['No existe un partido con ese ID'] };
            }
            // Los incidentes se pueden registrar en cualquier estado excepto cancelado
            if (partido.estado === 'cancelado') {
                return { success: false, message: 'No se pueden registrar incidentes en este partido', errors: ['El partido está cancelado'] };
            }
            if (partido.acta_cerrada) {
                return { success: false, message: 'El acta está cerrada', errors: ['No se pueden registrar incidentes en un acta cerrada'] };
            }
            if (partido.arbitraje.id_arbitro_principal.toString() !== dto.id_arbitro) {
                return { success: false, message: 'No autorizado', errors: ['Solo el árbitro principal puede registrar incidentes'] };
            }
            if (dto.minuto < 0 || dto.minuto > 130) {
                return { success: false, message: 'Minuto inválido', errors: ['El minuto debe estar entre 0 y 130'] };
            }
            // Validar incidente en catálogo
            const tipoIncidente = await catalogoIncidente_1.default.findOne({
                codigo: dto.codigo_incidente.toUpperCase(),
                activo: true
            });
            if (!tipoIncidente) {
                return { success: false, message: 'Tipo de incidente no válido', errors: [`El código "${dto.codigo_incidente}" no existe en el catálogo de incidentes`] };
            }
            // Validar que aplique al tipo de persona
            if (tipoIncidente.aplica_a !== 'ambos' && tipoIncidente.aplica_a !== dto.persona.tipo) {
                return { success: false, message: 'Incidente no aplicable', errors: [`El incidente "${tipoIncidente.nombre}" solo aplica a ${tipoIncidente.aplica_a}`] };
            }
            const ahora = new Date();
            const horaEvento = `${String(ahora.getHours()).padStart(2, '0')}:${String(ahora.getMinutes()).padStart(2, '0')}`;
            // 1. Registrar evento en el partido
            const eventoIncidente = {
                tipo: 'incidencia',
                minuto: dto.minuto,
                hora: horaEvento,
                equipo: dto.equipo,
                jugador: {
                    id_jugador: new mongoose_1.Types.ObjectId(dto.persona.id),
                    nombre: dto.persona.nombre,
                    numero: dto.persona.numero || 0
                },
                datos_adicionales: {
                    subtipo: 'incidente_disciplinario',
                    es_entrenador: dto.persona.tipo === 'entrenador',
                    codigo_incidente: tipoIncidente.codigo,
                    nombre_incidente: tipoIncidente.nombre,
                    descripcion: dto.descripcion || tipoIncidente.descripcion
                }
            };
            partido.eventos.push(eventoIncidente);
            if (partido.metadata) {
                partido.metadata.version_acta = (partido.metadata.version_acta || 1) + 1;
            }
            await partido.save();
            // 2. Calcular fechas de suspensión
            const fechaPartido = partido.horarios.programado.fecha;
            const fechaInicio = new Date(fechaPartido);
            fechaInicio.setDate(fechaInicio.getDate() + 1); // Inicia el día siguiente al partido
            const fechaFin = new Date(fechaInicio);
            // Estimación: 7 días por partido suspendido (el organizador ajusta por jornadas reales)
            fechaFin.setDate(fechaFin.getDate() + (tipoIncidente.partidos_suspendidos * 7));
            // 3. Crear la Sancion automáticamente
            const nuevaSancion = new Sancion_1.default({
                id_jugador: new mongoose_1.Types.ObjectId(dto.persona.id),
                id_equipo: dto.equipo === 'local'
                    ? partido.equipos.local.id_equipo
                    : partido.equipos.visitante.id_equipo,
                id_partido: new mongoose_1.Types.ObjectId(dto.id_partido),
                tipo: tipoIncidente.categoria || 'incidente_disciplinario',
                motivo: tipoIncidente.nombre,
                descripcion: dto.descripcion || tipoIncidente.descripcion || tipoIncidente.nombre,
                minuto: dto.minuto,
                fecha_sancion: fechaPartido,
                arbitro: new mongoose_1.Types.ObjectId(dto.id_arbitro),
                consecuencia: tipoIncidente.consecuencia,
                partidos_suspendidos: tipoIncidente.partidos_suspendidos,
                fecha_inicio_suspension: fechaInicio,
                fecha_fin_suspension: fechaFin,
                partidos_cumplidos: 0,
                estado: 'activa',
                apelacion: { solicitada: false }
            });
            await nuevaSancion.save();
            return {
                success: true,
                message: `Incidente registrado. Sanción generada: ${tipoIncidente.partidos_suspendidos} partido(s) suspendido(s)`,
                evento: eventoIncidente,
                sancion: {
                    id: nuevaSancion._id,
                    motivo: nuevaSancion.motivo,
                    consecuencia: nuevaSancion.consecuencia,
                    partidos_suspendidos: nuevaSancion.partidos_suspendidos,
                    fecha_inicio_suspension: nuevaSancion.fecha_inicio_suspension,
                    fecha_fin_suspension: nuevaSancion.fecha_fin_suspension,
                    estado: nuevaSancion.estado
                }
            };
        }
        catch (error) {
            console.error('Error al registrar incidente:', error);
            return { success: false, message: 'Error interno del servidor', errors: [error instanceof Error ? error.message : 'Error desconocido'] };
        }
    }
    // ============================================
    // OBTENER INCIDENTES DE UN PARTIDO
    // ============================================
    static async obtenerIncidentes(id_partido) {
        try {
            if (!mongoose_1.Types.ObjectId.isValid(id_partido)) {
                return { success: false, message: 'ID de partido inválido', errors: ['El ID proporcionado no es válido'] };
            }
            const partido = await Partido_1.default.findById(id_partido)
                .select('eventos equipos.local.nombre equipos.visitante.nombre');
            if (!partido) {
                return { success: false, message: 'Partido no encontrado', errors: ['No existe un partido con ese ID'] };
            }
            const incidentes = partido.eventos
                .filter(e => e.tipo === 'incidencia')
                .map(inc => ({
                minuto: inc.minuto,
                hora: inc.hora,
                equipo: inc.equipo,
                equipo_nombre: inc.equipo === 'local' ? partido.equipos.local.nombre : partido.equipos.visitante.nombre,
                persona: {
                    id: inc.jugador.id_jugador,
                    nombre: inc.jugador.nombre,
                    numero: inc.jugador.numero,
                    es_entrenador: inc.datos_adicionales?.es_entrenador || false
                },
                incidente: {},
                descripcion: inc.datos_adicionales?.descripcion
            }))
                .sort((a, b) => a.minuto - b.minuto);
            return {
                success: true,
                message: 'Incidentes obtenidos exitosamente',
                incidentes
            };
        }
        catch (error) {
            console.error('Error al obtener incidentes:', error);
            return { success: false, message: 'Error interno del servidor', errors: [error instanceof Error ? error.message : 'Error desconocido'] };
        }
    }
    // ============================================
    // OBTENER CATÁLOGO DE INCIDENTES
    // ============================================
    static async obtenerCatalogoIncidentes(aplica_a) {
        try {
            const filtro = { activo: true };
            if (aplica_a) {
                filtro.$or = [
                    { aplica_a },
                    { aplica_a: 'ambos' }
                ];
            }
            const incidentes = await catalogoIncidente_1.default.find(filtro)
                .select('codigo nombre descripcion categoria aplica_a partidos_suspendidos consecuencia')
                .sort({ orden: 1 })
                .lean();
            return { success: true, message: 'Catálogo de incidentes obtenido exitosamente', data: incidentes };
        }
        catch (error) {
            console.error('Error al obtener catálogo de incidentes:', error);
            return { success: false, message: 'Error interno del servidor', errors: [error instanceof Error ? error.message : 'Error desconocido'] };
        }
    }
}
exports.IncidentesService = IncidentesService;
