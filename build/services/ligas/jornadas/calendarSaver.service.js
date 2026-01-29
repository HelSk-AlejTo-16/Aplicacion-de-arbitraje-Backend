"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CalendarSaverService = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Liga_1 = __importDefault(require("../../../models/BD/Liga"));
const Cancha_1 = __importDefault(require("../../../models/BD/Cancha"));
const Usuario_model_1 = __importDefault(require("../../../models/BD/Usuario.model"));
const Equipo_1 = __importDefault(require("../../../models/BD/Equipo"));
const Jornada_1 = __importDefault(require("../../../models/BD/Jornada"));
const Partido_1 = __importDefault(require("../../../models/BD/Partido"));
const getCategoria_service_1 = __importDefault(require("../../categoria/get/getCategoria.service"));
class CalendarSaverService {
    /**
     * Guarda jornadas y partidos generados en la base de datos
     * ACTUALIZADO: Maneja partidos organizados por categoría
     */
    async guardarJornadas(jornadasGeneradas, idLiga, usuarioId) {
        const session = await mongoose_1.default.startSession();
        const errores = [];
        try {
            session.startTransaction();
            const jornadasGuardadas = [];
            const partidosGuardados = [];
            const idsJornadas = [];
            const idsPartidos = [];
            console.log(`Iniciando guardado de ${jornadasGeneradas.length} jornadas`);
            for (const [index, jornadaGen] of jornadasGeneradas.entries()) {
                try {
                    // Obtener todos los partidos de todas las categorías en esta jornada
                    const todosPartidos = this.obtenerTodosPartidosDeJornada(jornadaGen);
                    const jornadasBD = await Jornada_1.default.find({ id_liga: idLiga });
                    var numeroJornada = 1;
                    if (jornadasBD.length != 0) {
                        numeroJornada = jornadasBD.length + jornadaGen.numero_jornada;
                    }
                    else {
                        var numeroJornada = jornadaGen.numero_jornada;
                    }
                    // Crear jornada
                    const jornada = new Jornada_1.default({
                        id_liga: idLiga,
                        numero_jornada: numeroJornada,
                        nombre_jornada: jornadaGen.nombre_jornada,
                        fechas: {
                            inicio: jornadaGen.fechas.inicio,
                            termino: jornadaGen.fechas.termino,
                            hora_inicio_default: this.obtenerHoraMasTempranaDeJornada(jornadaGen),
                            hora_termino_default: this.obtenerHoraMasTardiaDeJornada(jornadaGen)
                        },
                        estado: 'programada',
                        metadata: {
                            // total_dias: jornadaGen.metadata.total_dias ?? 0,
                            // // total_partidos: jornadaGen.metadata.total_partidos ?? 0,
                            // total_categorias: jornadaGen.metadata.total_categorias,
                            usuario_creacion: usuarioId,
                            fecha_creacion: new Date()
                        }
                    });
                    const jornadaGuardada = await jornada.save({ session });
                    jornadasGuardadas.push(jornadaGuardada);
                    idsJornadas.push(jornadaGuardada._id.toString());
                    // Crear partidos de todas las categorías de esta jornada
                    let totalPartidosGuardados = 0;
                    for (const categoria of jornadaGen.categorias) {
                        console.log(`  Procesando categoría: ${categoria.id_categoria} (${categoria.partidos.length} partidos)`);
                        console.log("Id Jornada" + jornadaGuardada._id);
                        for (const [pIndex, partidoGen] of categoria.partidos.entries()) {
                            try {
                                const partido = await this.crearPartidoFromGenerado(partidoGen, jornadaGuardada._id, idLiga, usuarioId, session);
                                partidosGuardados.push(partido);
                                idsPartidos.push(partido._id.toString());
                                totalPartidosGuardados++;
                                if ((pIndex + 1) % 10 === 0) {
                                    console.log(`    Partidos de categoría ${categoria.id_categoria}: ${pIndex + 1}/${categoria.partidos.length}`);
                                }
                            }
                            catch (partidoError) {
                                errores.push({
                                    tipo: 'ERROR_PARTIDO',
                                    mensaje: `Error guardando partido ${pIndex + 1} de categoría ${categoria.id_categoria} en jornada ${index + 1}: ${partidoError.message}`,
                                    datos: {
                                        jornada: jornadaGen.numero_jornada,
                                        categoria: categoria.id_categoria,
                                        partido_index: pIndex,
                                        equipos: `${partidoGen.equipo_local} vs ${partidoGen.equipo_visitante}`
                                    }
                                });
                                console.error(`Error en partido ${pIndex + 1} de categoría ${categoria.id_categoria}:`, partidoError);
                            }
                        }
                    }
                    console.log(`Jornada ${index + 1} completada: ${totalPartidosGuardados} partidos en ${jornadaGen.categorias.length} categorías`);
                }
                catch (jornadaError) {
                    errores.push({
                        tipo: 'ERROR_JORNADA',
                        mensaje: `Error guardando jornada ${index + 1}: ${jornadaError.message}`,
                        datos: {
                            numero_jornada: jornadaGen.numero_jornada,
                            // total_categorias: jornadaGen.categorias.length,
                            // total_partidos: jornadaGen.metadata.total_partidos
                        }
                    });
                    console.error(`Error en jornada ${index + 1}:`, jornadaError);
                }
            }
            await session.commitTransaction();
            session.endSession();
            console.log(`Guardado completado: ${jornadasGuardadas.length} jornadas, ${partidosGuardados.length} partidos`);
            return {
                success: errores.length === 0,
                datos_guardados: {
                    jornadas: jornadasGuardadas.length,
                    partidos: partidosGuardados.length,
                    ids_jornadas: idsJornadas,
                    ids_partidos: idsPartidos
                },
                errores
            };
        }
        catch (error) {
            await session.abortTransaction();
            session.endSession();
            console.error('Error general en guardado:', error);
            errores.push({
                tipo: 'ERROR_TRANSACCION',
                mensaje: `Error en transacción: ${error.message}`,
                datos: { error: error.toString() }
            });
            return {
                success: false,
                datos_guardados: {
                    jornadas: 0,
                    partidos: 0,
                    ids_jornadas: [],
                    ids_partidos: []
                },
                errores
            };
        }
    }
    /**
     * Obtiene todos los partidos de una jornada (de todas las categorías)
     */
    obtenerTodosPartidosDeJornada(jornada) {
        return jornada.categorias.flatMap(categoria => categoria.partidos);
    }
    /**
     * Obtiene la hora más temprana de los partidos de una jornada
     * ACTUALIZADO: Considera todas las categorías
     */
    obtenerHoraMasTempranaDeJornada(jornada) {
        const todosPartidos = this.obtenerTodosPartidosDeJornada(jornada);
        if (todosPartidos.length === 0)
            return '08:00';
        return todosPartidos.reduce((earliest, partido) => partido.hora_inicio < earliest ? partido.hora_inicio : earliest, todosPartidos[0].hora_inicio);
    }
    /**
     * Obtiene la hora más tardía de los partidos de una jornada
     * ACTUALIZADO: Considera todas las categorías
     */
    obtenerHoraMasTardiaDeJornada(jornada) {
        const todosPartidos = this.obtenerTodosPartidosDeJornada(jornada);
        if (todosPartidos.length === 0)
            return '20:00';
        return todosPartidos.reduce((latest, partido) => partido.hora_fin > latest ? partido.hora_fin : latest, todosPartidos[0].hora_fin);
    }
    /**
     * Crea un partido en la base de datos a partir de los datos generados
     * ACTUALIZADO: Maneja información de categoría
     */
    async crearPartidoFromGenerado(partidoGen, idJornada, idLiga, usuarioId, session) {
        // Obtener información de equipos
        const [equipoLocal, equipoVisitante] = await Promise.all([
            Equipo_1.default.findById(partidoGen.equipo_local).session(session),
            Equipo_1.default.findById(partidoGen.equipo_visitante).session(session)
        ]);
        console.log(partidoGen);
        if (!equipoLocal) {
            throw new Error(`Equipo local no encontrado: ${partidoGen.equipo_local}`);
        }
        if (!equipoVisitante) {
            throw new Error(`Equipo visitante no encontrado: ${partidoGen.equipo_visitante}`);
        }
        // Obtener información del árbitro
        const arbitro = await Usuario_model_1.default.findById(partidoGen.arbitro_principal).session(session);
        if (!arbitro) {
            throw new Error(`Árbitro no encontrado: ${partidoGen.arbitro_principal}`);
        }
        // Obtener información de la cancha
        const cancha = await Cancha_1.default.findById(partidoGen.id_cancha).session(session);
        if (!cancha) {
            throw new Error(`Cancha no encontrada: ${partidoGen.id_cancha}`);
        }
        // Generar código único para el partido
        const codigoUnico = await this.generarCodigoUnico(idLiga, partidoGen);
        // Crear alineaciones vacías
        const alineacionLocal = await this.crearAlineacionVacia(equipoLocal._id, session);
        const alineacionVisitante = await this.crearAlineacionVacia(equipoVisitante._id, session);
        // Crear partido con información de categoría
        const partido = new Partido_1.default({
            codigo_unico: codigoUnico,
            id_jornada: idJornada,
            id_liga: idLiga,
            id_categoria: partidoGen.id_categoria || null,
            equipos: {
                local: {
                    id_equipo: equipoLocal._id,
                    nombre: equipoLocal.nombre_equipo,
                    alineacion_titular: alineacionLocal,
                    suplentes: []
                },
                visitante: {
                    id_equipo: equipoVisitante._id,
                    nombre: equipoVisitante.nombre_equipo,
                    alineacion_titular: alineacionVisitante,
                    suplentes: []
                }
            },
            eventos: [],
            resultado: {
                goles_local: 0,
                goles_visitante: 0,
                goles_detalle: []
            },
            arbitraje: {
                id_arbitro_principal: arbitro._id,
                arbitros_asistentes: [],
                observaciones: '',
                incidencias_arbitrales: []
            },
            cancha: {
                id_cancha: cancha._id,
                nombre: `Cancha ${cancha.numero_cancha}`,
                direccion: await this.obtenerDireccionCancha(cancha._id, session),
                condiciones: '',
                observaciones: ''
            },
            horarios: {
                programado: {
                    fecha: partidoGen.fecha_programada,
                    hora_inicio: partidoGen.hora_inicio,
                    hora_termino: partidoGen.hora_fin
                },
                real: {
                    hora_inicio: '',
                    hora_termino: '',
                    duracion_real: 0,
                    motivo_retraso: '',
                    tiempo_adicional: 0
                }
            },
            sanciones_posteriores: [],
            condiciones_climaticas: {
                temperatura: 0,
                clima: '',
                humedad: 0,
                viento: ''
            },
            estado: 'programado',
            acta_cerrada: false,
            confirmaciones: {
                arbitro_principal: false,
                capitan_local: false,
                capitan_visitante: false,
                delegado_local: false,
                delegado_visitante: false
            },
            metadata: {
                version_acta: 1,
                hash_validacion: await this.generarHashValidacion(partidoGen),
                dispositivo_registro: 'sistema_generacion',
                ip_registro: '127.0.0.1',
                usuario_creacion: usuarioId,
                fecha_creacion: new Date(),
                turno: partidoGen.turno,
                orden_dia: partidoGen.orden_dia,
                dia_jornada: partidoGen.dia_jornada
            }
        });
        const partidoGuardado = await partido.save({ session });
        return partidoGuardado;
    }
    /**
     * Genera un código único para el partido
     */
    async generarCodigoUnico(idLiga, partidoGen) {
        const categoria = await getCategoria_service_1.default.obtenerPorId(partidoGen.id_categoria);
        const fecha = new Date(partidoGen.fecha_programada);
        const fechaStr = fecha.toISOString().split('T')[0].replace(/-/g, '');
        const horaStr = partidoGen.hora_inicio.replace(':', '');
        const categoriaStr = categoria.nombre_categoria.substring(0, 3).toUpperCase();
        const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();
        return `PT-${idLiga.substring(0, 3)}-${categoriaStr}-${fechaStr}-${horaStr}-${randomStr}`;
    }
    /**
     * Obtiene la dirección de una cancha
     */
    async obtenerDireccionCancha(idCancha, session) {
        const cancha = await Cancha_1.default.findById(idCancha)
            .populate('id_complejo')
            .session(session);
        if (cancha && cancha.id_complejo) {
            const complejo = cancha.id_complejo;
            return `${complejo.direccion.calle} ${complejo.direccion.numero}, ${complejo.direccion.colonia}`;
        }
        return 'Dirección no disponible';
    }
    /**
     * Crea alineación vacía para un equipo
     */
    async crearAlineacionVacia(idEquipo, session) {
        // Aquí podrías implementar la lógica para crear una alineación inicial
        // basada en los jugadores del equipo
        return [];
    }
    /**
     * Genera hash de validación para el partido
     */
    async generarHashValidacion(partidoGen) {
        const categoria = await getCategoria_service_1.default.obtenerPorId(partidoGen.id_categoria);
        const data = `${partidoGen.equipo_local}-${partidoGen.equipo_visitante}-${categoria?.nombre_categoria}-${partidoGen.fecha_programada}-${partidoGen.hora_inicio}`;
        // Implementar hash real (SHA-256) en producción
        return Buffer.from(data).toString('base64').substring(0, 32);
    }
    /**
     * Formatea las jornadas y partidos para respuesta al frontend
     * ACTUALIZADO: Maneja estructura de categorías
     */
    async formatearParaFrontend(jornadasGeneradas) {
        return jornadasGeneradas.map(jornada => ({
            datos_jornada: {
                numero_jornada: jornada.numero_jornada,
                nombre_jornada: jornada.nombre_jornada,
                fechas: {
                    inicio: jornada.fechas.inicio,
                    termino: jornada.fechas.termino,
                    dias: jornada.fechas.dias
                },
                estado: jornada.estado,
                metadata: jornada.metadata
            },
            // NUEVO: Organizar por categorías
            categorias: jornada.categorias.map(categoria => ({
                id_categoria: categoria.id_categoria,
                // total_partidos: categoria.total_partidos ?? 0,
                equipos_participantes: categoria.equipos_participantes,
                datos_partido: categoria.partidos.map((partido, index) => ({
                    partido_numero: index + 1,
                    id_temporal: partido.id_temporal,
                    equipo_local: partido.equipo_local,
                    equipo_visitante: partido.equipo_visitante,
                    id_categoria: partido.id_categoria,
                    fecha: partido.fecha_programada,
                    dia_jornada: partido.dia_jornada,
                    hora_inicio: partido.hora_inicio,
                    hora_fin: partido.hora_fin,
                    cancha: partido.id_cancha,
                    arbitro: partido.arbitro_principal,
                    turno: partido.turno,
                    orden_dia: partido.orden_dia,
                    restricciones_cumplidas: partido.restricciones_cumplidas
                }))
            }))
        }));
    }
    /**
     * Valida si se pueden guardar las jornadas
     * ACTUALIZADO: Maneja validación por categoría
     */
    async validarGuardadoJornadas(jornadasGeneradas, idLiga) {
        const errores = [];
        const advertencias = [];
        try {
            // Verificar que la liga existe
            const liga = await Liga_1.default.findById(idLiga);
            if (!liga) {
                errores.push('La liga no existe');
                return { esValido: false, errores, advertencias };
            }
            // Verificar que no haya jornadas duplicadas
            // const jornadasExistentes = await Jornada.find({
            //   id_liga: idLiga,
            //   numero_jornada: { $in: jornadasGeneradas.map(j => j.numero_jornada) }
            // });
            // if (jornadasExistentes.length > 0) {
            //   const numerosDuplicados = jornadasExistentes.map(j => j.numero_jornada);
            //   errores.push(`Ya existen jornadas con los números: ${numerosDuplicados.join(', ')}`);
            // }
            // Verificar conflictos de horarios por categoría
            const conflictos = await this.buscarConflictosHorariosPorCategoria(jornadasGeneradas, idLiga);
            if (conflictos.length > 0) {
                advertencias.push(`Se detectaron ${conflictos.length} posibles conflictos de horario`);
            }
            // Validar que todas las categorías sean válidas para la liga
            const categoriasLiga = liga.categorias_permitidas || [];
            const categoriasGeneradas = new Set();
            jornadasGeneradas.forEach(jornada => {
                jornada.categorias.forEach(categoria => {
                    categoriasGeneradas.add(categoria.id_categoria);
                });
            });
            for (const categoria of categoriasGeneradas) {
                const objectId = new mongoose_1.default.Types.ObjectId(categoria);
                if (!categoriasLiga.includes(objectId)) {
                    advertencias.push(`Categoría "${categoria}" no está permitida en la liga`);
                }
            }
            return {
                esValido: errores.length === 0,
                errores,
                advertencias
            };
        }
        catch (error) {
            errores.push(`Error en validación: ${error.message}`);
            return { esValido: false, errores, advertencias };
        }
    }
    /**
     * Busca conflictos de horarios por categoría
     */
    async buscarConflictosHorariosPorCategoria(jornadasGeneradas, idLiga) {
        const conflictos = [];
        try {
            // Obtener todos los partidos existentes de la liga
            const partidosExistentes = await Partido_1.default.find({ id_liga: idLiga })
                .populate('equipos.local.id_equipo equipos.visitante.id_equipo');
            // Recolectar todos los partidos generados organizados por categoría
            const partidosGeneradosPorCategoria = new Map();
            jornadasGeneradas.forEach(jornada => {
                jornada.categorias.forEach(categoria => {
                    if (!partidosGeneradosPorCategoria.has(categoria.id_categoria)) {
                        partidosGeneradosPorCategoria.set(categoria.id_categoria, []);
                    }
                    categoria.partidos.forEach(partido => {
                        partidosGeneradosPorCategoria.get(categoria.id_categoria).push({
                            equipo_local: partido.equipo_local,
                            equipo_visitante: partido.equipo_visitante,
                            fecha: partido.fecha_programada,
                            hora_inicio: partido.hora_inicio,
                            hora_fin: partido.hora_fin,
                            cancha: partido.id_cancha.toString()
                        });
                    });
                });
            });
            // Verificar conflictos por categoría
            for (const [categoria, partidosGenerados] of partidosGeneradosPorCategoria) {
                for (const partidoGen of partidosGenerados) {
                    // Verificar conflictos de cancha
                    const conflictosCancha = partidosExistentes.filter(p => {
                        const fechaPartido = new Date(p.horarios.programado.fecha);
                        const fechaGen = new Date(partidoGen.fecha);
                        return p.cancha.id_cancha.toString() === partidoGen.cancha &&
                            fechaPartido.toDateString() === fechaGen.toDateString() &&
                            this.horariosSeSuperponen(p.horarios.programado.hora_inicio, p.horarios.programado.hora_termino, partidoGen.hora_inicio, partidoGen.hora_fin);
                    });
                    if (conflictosCancha.length > 0) {
                        conflictos.push({
                            tipo: 'CONFLICTO_CANCHA',
                            detalles: `Cancha ${partidoGen.cancha} ya tiene partido programado en ese horario`,
                            categoria
                        });
                    }
                    // Verificar conflictos de equipo (misma categoría)
                    const conflictosEquipo = partidosExistentes.filter(p => {
                        const fechaPartido = new Date(p.horarios.programado.fecha);
                        const fechaGen = new Date(partidoGen.fecha);
                        // Verificar si es el mismo equipo y misma categoría
                        const mismoEquipo = p.equipos.local.id_equipo.toString() === partidoGen.equipo_local ||
                            p.equipos.local.id_equipo.toString() === partidoGen.equipo_visitante ||
                            p.equipos.visitante.id_equipo.toString() === partidoGen.equipo_local ||
                            p.equipos.visitante.id_equipo.toString() === partidoGen.equipo_visitante;
                        const mismaCategoria = p.id_categoria === categoria;
                        return mismoEquipo && mismaCategoria &&
                            fechaPartido.toDateString() === fechaGen.toDateString() &&
                            this.horariosSeSuperponen(p.horarios.programado.hora_inicio, p.horarios.programado.hora_termino, partidoGen.hora_inicio, partidoGen.hora_fin);
                    });
                    if (conflictosEquipo.length > 0) {
                        conflictos.push({
                            tipo: 'CONFLICTO_EQUIPO',
                            detalles: `Uno de los equipos ya tiene partido programado en ese horario en la misma categoría`,
                            categoria
                        });
                    }
                }
            }
        }
        catch (error) {
            console.error('Error buscando conflictos:', error);
        }
        return conflictos;
    }
    /**
     * Verifica si dos horarios se superponen
     */
    horariosSeSuperponen(inicio1, fin1, inicio2, fin2) {
        const [h1_inicio, m1_inicio] = inicio1.split(':').map(Number);
        const [h1_fin, m1_fin] = fin1.split(':').map(Number);
        const [h2_inicio, m2_inicio] = inicio2.split(':').map(Number);
        const [h2_fin, m2_fin] = fin2.split(':').map(Number);
        const minutosInicio1 = h1_inicio * 60 + m1_inicio;
        const minutosFin1 = h1_fin * 60 + m1_fin;
        const minutosInicio2 = h2_inicio * 60 + m2_inicio;
        const minutosFin2 = h2_fin * 60 + m2_fin;
        return (minutosInicio1 < minutosFin2 && minutosFin1 > minutosInicio2);
    }
}
exports.CalendarSaverService = CalendarSaverService;
