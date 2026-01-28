"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JornadaServices = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const calendarSaver_service_1 = require("../calendarSaver.service");
const Jornada_1 = __importDefault(require("../../../../models/BD/Jornada"));
const Partido_1 = __importDefault(require("../../../../models/BD/Partido"));
const Liga_1 = __importDefault(require("../../../../models/BD/Liga"));
const jornadaGenerator_service_1 = require("../jornadaGenerator.service");
const jornadaGenerator = new jornadaGenerator_service_1.JornadaGeneratorService();
class JornadaServices {
    constructor() {
        this.calendarSaver = new calendarSaver_service_1.CalendarSaverService();
    }
    /**
     * Guarda jornadas nuevas (compatibilidad con sistema existente)
     */
    async guardarJornadasNuevas(jornadasGeneradas, idLiga, usuarioId) {
        return await this.calendarSaver.guardarJornadas(jornadasGeneradas, idLiga, usuarioId);
    }
    /**
     * Procesa operaciones múltiples (agregar, editar, eliminar)
     */
    async procesarOperaciones(payload) {
        const session = await mongoose_1.default.startSession();
        const errores = [];
        const resultados = {
            jornadasCreadas: 0,
            jornadasEditadas: 0,
            jornadasEliminadas: 0,
            partidosAgregados: 0,
            partidosEditados: 0,
            partidosEliminados: 0
        };
        try {
            session.startTransaction();
            // 1. Crear jornadas nuevas
            if (payload.jornadasNuevas && payload.jornadasNuevas.length > 0) {
                const resultado = await this.guardarJornadasNuevas(payload.jornadasNuevas, payload.idLiga, payload.usuarioId);
                if (resultado.success && resultado.datos_guardados) {
                    resultados.jornadasCreadas = resultado.datos_guardados.jornadas;
                }
                if (resultado.errores) {
                    errores.push(...resultado.errores);
                }
            }
            // 2. Agregar partidos a jornadas existentes
            if (payload.partidosAgregar && payload.partidosAgregar.length > 0) {
                const resultadoAgregar = await this.agregarPartidos(payload.partidosAgregar, payload.idLiga, payload.usuarioId, session);
                resultados.partidosAgregados = resultadoAgregar.agregados;
                if (resultadoAgregar.errores) {
                    errores.push(...resultadoAgregar.errores);
                }
            }
            // 3. Eliminar partidos
            if (payload.partidosEliminar && payload.partidosEliminar.length > 0) {
                const resultadoEliminar = await this.eliminarPartidos(payload.partidosEliminar, session);
                resultados.partidosEliminados = resultadoEliminar.eliminados;
                if (resultadoEliminar.errores) {
                    errores.push(...resultadoEliminar.errores);
                }
            }
            // 4. Editar partidos existentes
            if (payload.partidosEditados && payload.partidosEditados.length > 0) {
                const resultadoEditar = await this.editarPartidos(payload.partidosEditados, session);
                resultados.partidosEditados = resultadoEditar.editados;
                if (resultadoEditar.errores) {
                    errores.push(...resultadoEditar.errores);
                }
            }
            // 5. Editar jornadas existentes
            if (payload.jornadasEditadas && payload.jornadasEditadas.length > 0) {
                const resultadoEditarJornadas = await this.editarJornadas(payload.jornadasEditadas, session);
                resultados.jornadasEditadas = resultadoEditarJornadas.editadas;
                if (resultadoEditarJornadas.errores) {
                    errores.push(...resultadoEditarJornadas.errores);
                }
            }
            // 6. Eliminar jornadas existentes
            if (payload.jornadasEliminadas && payload.jornadasEliminadas.length > 0) {
                const resultadoEliminarJornadas = await this.eliminarJornadas(payload.jornadasEliminadas, session);
                resultados.jornadasEliminadas = resultadoEliminarJornadas.eliminadas;
                if (resultadoEliminarJornadas.errores) {
                    errores.push(...resultadoEliminarJornadas.errores);
                }
            }
            await session.commitTransaction();
            session.endSession();
            return {
                success: errores.length === 0,
                operaciones: resultados,
                errores
            };
        }
        catch (error) {
            await session.abortTransaction();
            session.endSession();
            errores.push({
                tipo: 'ERROR_TRANSACCION',
                mensaje: `Error en transacción: ${error.message}`,
                datos: { error: error.toString() }
            });
            return {
                success: false,
                operaciones: resultados,
                errores
            };
        }
    }
    /**
     * Agregar partidos a jornadas existentes
     */
    async agregarPartidos(partidos, idLiga, usuarioId, session) {
        const errores = [];
        let agregados = 0;
        for (const partidoGen of partidos) {
            try {
                // Verificar que la jornada exista
                const jornada = await Jornada_1.default.findOne({
                    numero_jornada: partidoGen.dia_jornada || 1,
                    id_liga: idLiga
                }).session(session);
                if (!jornada) {
                    errores.push({
                        tipo: 'ERROR_JORNADA_NO_ENCONTRADA',
                        mensaje: `Jornada no encontrada para partido`,
                        datos: { partido: partidoGen }
                    });
                    continue;
                }
                // Crear partido usando el método existente del CalendarSaverService
                const partido = await this.calendarSaver['crearPartidoFromGenerado'](partidoGen, jornada._id, idLiga, usuarioId, session);
                await partido.save({ session });
                agregados++;
            }
            catch (error) {
                errores.push({
                    tipo: 'ERROR_AGREGAR_PARTIDO',
                    mensaje: `Error agregando partido: ${error.message}`,
                    datos: { partido: partidoGen, error: error.toString() }
                });
            }
        }
        return { agregados, errores: errores.length > 0 ? errores : undefined };
    }
    /**
     * Eliminar partidos (solo si no han iniciado)
     */
    async eliminarPartidos(partidoIds, session) {
        const errores = [];
        try {
            // Verificar que los partidos no hayan iniciado
            const partidos = await Partido_1.default.find({
                _id: { $in: partidoIds },
                estado: { $in: ['en_juego', 'finalizado'] }
            }).session(session);
            if (partidos.length > 0) {
                const idsIniciados = partidos.map(p => p._id.toString());
                errores.push(`No se pueden eliminar partidos que ya han iniciado: ${idsIniciados.join(', ')}`);
                // Filtrar solo los partidos que sí se pueden eliminar
                partidoIds = partidoIds.filter(id => !idsIniciados.includes(id));
            }
            const resultado = await Partido_1.default.deleteMany({ _id: { $in: partidoIds } }, { session });
            return {
                eliminados: resultado.deletedCount || 0,
                errores: errores.length > 0 ? errores : undefined
            };
        }
        catch (error) {
            errores.push(`Error eliminando partidos: ${error.message}`);
            return { eliminados: 0, errores };
        }
    }
    /**
     * Editar partidos existentes
     */
    async editarPartidos(partidosEditados, session) {
        const errores = [];
        let editados = 0;
        for (const { id, cambios } of partidosEditados) {
            try {
                // Buscar partido existente
                const partido = await Partido_1.default.findById(id).session(session);
                if (!partido) {
                    errores.push(`Partido no encontrado: ${id}`);
                    continue;
                }
                // Actualizar solo los campos proporcionados
                if (cambios.equipo_local) {
                    partido.equipos.local.id_equipo = new mongoose_1.default.Types.ObjectId(cambios.equipo_local);
                }
                if (cambios.equipo_visitante) {
                    partido.equipos.visitante.id_equipo = new mongoose_1.default.Types.ObjectId(cambios.equipo_visitante);
                }
                if (cambios.fecha_programada) {
                    partido.horarios.programado.fecha = cambios.fecha_programada;
                }
                if (cambios.hora_inicio) {
                    partido.horarios.programado.hora_inicio = cambios.hora_inicio;
                }
                if (cambios.hora_fin) {
                    partido.horarios.programado.hora_termino = cambios.hora_fin;
                }
                if (cambios.id_cancha) {
                    partido.cancha.id_cancha = new mongoose_1.default.Types.ObjectId(cambios.id_cancha);
                }
                if (cambios.arbitro_principal) {
                    partido.arbitraje.id_arbitro_principal = new mongoose_1.default.Types.ObjectId(cambios.arbitro_principal);
                }
                if (cambios.id_categoria) {
                    partido.id_categoria = cambios.id_categoria;
                }
                await partido.save({ session });
                editados++;
            }
            catch (error) {
                errores.push(`Error editando partido ${id}: ${error.message}`);
            }
        }
        return { editados, errores: errores.length > 0 ? errores : undefined };
    }
    /**
     * Editar jornadas existentes
     */
    async editarJornadas(jornadasEditadas, session) {
        const errores = [];
        let editadas = 0;
        for (const { id, cambios } of jornadasEditadas) {
            try {
                const jornada = await Jornada_1.default.findById(id).session(session);
                if (!jornada) {
                    errores.push(`Jornada no encontrada: ${id}`);
                    continue;
                }
                // Actualizar campos
                if (cambios.numero_jornada !== undefined) {
                    jornada.numero_jornada = cambios.numero_jornada;
                }
                if (cambios.nombre_jornada) {
                    jornada.nombre_jornada = cambios.nombre_jornada;
                }
                if (cambios.estado) {
                    jornada.estado = cambios.estado;
                }
                if (cambios.fechas) {
                    if (cambios.fechas.inicio) {
                        jornada.fechas.inicio = cambios.fechas.inicio;
                    }
                    if (cambios.fechas.termino) {
                        jornada.fechas.termino = cambios.fechas.termino;
                    }
                }
                jornada.fecha_actualizacion = new Date();
                await jornada.save({ session });
                editadas++;
            }
            catch (error) {
                errores.push(`Error editando jornada ${id}: ${error.message}`);
            }
        }
        return { editadas, errores: errores.length > 0 ? errores : undefined };
    }
    /**
     * Eliminar jornadas y sus partidos (solo si no han iniciado)
     */
    async eliminarJornadas(jornadaIds, session) {
        const errores = [];
        console.log("Jornadas ids");
        console.log(jornadaIds);
        try {
            // Verificar que ninguna jornada tenga partidos iniciados
            const jornadasConPartidosActivos = await Jornada_1.default.aggregate([
                {
                    $match: { _id: { $in: jornadaIds.map(id => new mongoose_1.default.Types.ObjectId(id)) } }
                },
                {
                    $lookup: {
                        from: 'partidos',
                        localField: '_id',
                        foreignField: 'id_jornada',
                        as: 'partidos'
                    }
                },
                {
                    $match: {
                        'partidos.estado': { $in: ['en_juego', 'finalizado'] }
                    }
                }
            ]).session(session);
            if (jornadasConPartidosActivos.length > 0) {
                const idsConPartidosActivos = jornadasConPartidosActivos.map(j => j._id.toString());
                errores.push(`No se pueden eliminar jornadas con partidos activos: ${idsConPartidosActivos.join(', ')}`);
                // Filtrar jornadas que sí se pueden eliminar
                jornadaIds = jornadaIds.filter(id => !idsConPartidosActivos.includes(id));
            }
            // Eliminar partidos relacionados primero
            await Partido_1.default.deleteMany({ id_jornada: { $in: jornadaIds } }, { session });
            // Eliminar jornadas
            const resultado = await Jornada_1.default.deleteMany({ _id: { $in: jornadaIds } }, { session });
            return {
                eliminadas: resultado.deletedCount || 0,
                errores: errores.length > 0 ? errores : undefined
            };
        }
        catch (error) {
            errores.push(`Error eliminando jornadas: ${error.message}`);
            return { eliminadas: 0, errores };
        }
    }
    /**
     * Obtener jornadas con el formato unificado
     */
    async obtenerJornadasUnificado(idLiga) {
        try {
            const liga = await Liga_1.default.findById(idLiga);
            if (!liga)
                throw new Error('Liga no encontrada');
            const jornadas = await Jornada_1.default.find({ id_liga: idLiga }).sort({ numero_jornada: 1 });
            const jornadasUnificadas = [];
            for (const jornada of jornadas) {
                const partidosPorCategoria = [];
                // Obtener partidos por cada categoría de la liga
                for (const categoriaId of liga.categorias_permitidas) {
                    const partidos = await Partido_1.default.find({
                        id_jornada: jornada._id,
                        id_categoria: categoriaId.toString()
                    });
                    if (partidos.length > 0) {
                        const partidosGenerados = partidos.map(p => ({
                            id_temporal: p._id.toString(),
                            equipo_local: p.equipos.local.id_equipo.toString(),
                            equipo_visitante: p.equipos.visitante.id_equipo.toString(),
                            id_categoria: p.id_categoria,
                            fecha_programada: p.horarios.programado.fecha,
                            hora_inicio: p.horarios.programado.hora_inicio,
                            hora_fin: p.horarios.programado.hora_termino,
                            id_cancha: p.cancha.id_cancha,
                            arbitro_principal: p.arbitraje.id_arbitro_principal.toString(),
                            turno: jornadaGenerator.determinarTurno(p.horarios.programado.hora_inicio),
                            restricciones_cumplidas: {
                                equipo_descanso_previo: true,
                                arbitro_disponible: true,
                                cancha_disponible: true,
                                equipo_no_juega_doble: true,
                                categoria_valida: true,
                                horario_permitido: true
                            }
                        }));
                        const equiposParticipantes = [
                            ...new Set(partidosGenerados.flatMap(p => [p.equipo_local, p.equipo_visitante]))
                        ];
                        partidosPorCategoria.push({
                            id_categoria: categoriaId.toString(),
                            partidos: partidosGenerados,
                            equipos_participantes: equiposParticipantes,
                            total_partidos: partidosGenerados.length
                        });
                    }
                }
                // Calcular días entre inicio y término
                const inicio = new Date(jornada.fechas.inicio);
                const termino = new Date(jornada.fechas.termino);
                const dias = [];
                let currentDate = new Date(inicio);
                while (currentDate <= termino) {
                    dias.push(new Date(currentDate));
                    currentDate.setDate(currentDate.getDate() + 1);
                }
                // Calcular metadata
                const totalPartidos = partidosPorCategoria.reduce((sum, cat) => sum + cat.total_partidos, 0);
                const canchasUtilizadas = Array.from(new Set(partidosPorCategoria.flatMap(cat => cat.partidos.map(p => p.id_cancha.toString()))));
                const arbitrosUtilizados = Array.from(new Set(partidosPorCategoria.flatMap(cat => cat.partidos.map(p => p.arbitro_principal))));
                const equiposConPartido = Array.from(new Set(partidosPorCategoria.flatMap(cat => cat.equipos_participantes)));
                const jornadaUnificada = {
                    id: jornada._id.toString(),
                    numero_jornada: jornada.numero_jornada,
                    nombre_jornada: jornada.nombre_jornada,
                    fechas: {
                        inicio: jornada.fechas.inicio,
                        termino: jornada.fechas.termino,
                        dias
                    },
                    categorias: partidosPorCategoria,
                    estado: jornada.estado,
                    metadata: {
                        total_dias: dias.length,
                        total_partidos: totalPartidos,
                        total_categorias: partidosPorCategoria.length,
                        equipos_con_partido: equiposConPartido,
                        canchas_utilizadas: canchasUtilizadas,
                        arbitros_utilizados: arbitrosUtilizados
                    }
                };
                jornadasUnificadas.push(jornadaUnificada);
            }
            return jornadasUnificadas;
        }
        catch (error) {
            console.error('Error obteniendo jornadas unificadas:', error);
            throw error;
        }
    }
}
exports.JornadaServices = JornadaServices;
