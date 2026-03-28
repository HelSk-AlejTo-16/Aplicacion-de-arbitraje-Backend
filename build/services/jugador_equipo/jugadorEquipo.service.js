"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JugadorEquipoService = void 0;
const JugadorEquipo_model_1 = __importDefault(require("../../models/BD/relation/JugadorEquipo.model"));
const Equipo_1 = __importDefault(require("../../models/BD/Equipo"));
const Usuario_model_1 = __importDefault(require("../../models/BD/Usuario.model"));
class JugadorEquipoService {
    // Obtiene la lista paginada de jugadores en un equipo con filtros aplicados
    static async obtenerJugadoresPorEquipoPaginado(idEquipo, filtros = {}, opciones) {
        const query = {
            id_equipo: idEquipo
        };
        if (filtros.estado) {
            query.estado = filtros.estado;
        }
        if (filtros.numero_camiseta) {
            query['configuracion.numero_camiseta'] = filtros.numero_camiseta;
        }
        if (filtros.fecha_desde || filtros.fecha_hasta) {
            query.fecha_inscripcion = {};
            if (filtros.fecha_desde)
                query.fecha_inscripcion.$gte = filtros.fecha_desde;
            if (filtros.fecha_hasta)
                query.fecha_inscripcion.$lte = filtros.fecha_hasta;
        }
        if (filtros.search) {
            const jugadores = await Usuario_model_1.default.find({
                $or: [
                    { 'datos_personales.nombre': { $regex: filtros.search, $options: 'i' } },
                    { 'datos_personales.apellido_p': { $regex: filtros.search, $options: 'i' } },
                    { 'datos_personales.apellido_m': { $regex: filtros.search, $options: 'i' } }
                ],
                tipo: 'participante'
            }).select('_id').lean();
            const jugadorIds = jugadores.map(j => j._id);
            query.id_jugador = { $in: jugadorIds };
        }
        const skip = (opciones.pagina - 1) * opciones.limite;
        const direccion = opciones.orden === 'desc' ? -1 : 1;
        const sort = {
            createdAt: direccion
        };
        if (opciones.ordenarPor === 'numero') {
            sort['configuracion.numero_camiseta'] = direccion;
        }
        const [data, total] = await Promise.all([
            JugadorEquipo_model_1.default.find(query)
                .populate({
                path: 'id_jugador',
                select: 'datos_personales datos_especificos'
            })
                .populate({
                path: 'id_equipo',
                select: 'nombre_equipo'
            })
                .sort(sort)
                .skip(skip)
                .limit(opciones.limite)
                .lean(),
            JugadorEquipo_model_1.default.countDocuments(query)
        ]);
        const totalPaginas = Math.ceil(total / opciones.limite);
        return {
            data,
            paginacion: {
                pagina_actual: opciones.pagina,
                total_paginas: totalPaginas,
                total_items: total,
                limite: opciones.limite,
                tiene_siguiente: opciones.pagina < totalPaginas,
                tiene_anterior: opciones.pagina > 1
            }
        };
    }
    // Obtiene el equipo actual activo de un jugador específico
    static async obtenerEquipoActualJugador(idJugador) {
        // 1. Intentamos buscar el que esté 'activo'
        let jugadorEquipo = await JugadorEquipo_model_1.default.findOne({
            id_jugador: idJugador,
            estado: 'activo'
        })
            .populate('id_equipo')
            .populate('id_jugador')
            .lean();
        // 2. Si no hay uno activo, buscamos el último inactivo (por fecha de baja)
        if (!jugadorEquipo) {
            jugadorEquipo = await JugadorEquipo_model_1.default.findOne({
                id_jugador: idJugador,
                estado: 'inactivo'
            })
                .sort({ fecha_baja: -1 }) // Trae el más reciente primero
                .populate('id_equipo')
                .populate('id_jugador')
                .lean();
        }
        return jugadorEquipo;
    }
    // Da de baja a un jugador de un equipo, marcándolo como inactivo
    static async bajaJugadorEquipo(idEquipo, idJugador) {
        try {
            const jugadorEquipo = await JugadorEquipo_model_1.default.findOne({
                id_equipo: idEquipo,
                id_jugador: idJugador,
                estado: 'activo'
            });
            if (!jugadorEquipo) {
                const jugadorEquipo = await JugadorEquipo_model_1.default.findOne({
                    id_equipo: idEquipo,
                    id_jugador: idJugador,
                    estado: 'inactivo'
                });
                if (!jugadorEquipo) {
                    throw new Error('Jugador no encontrado en el equipo o ya está inactivo');
                }
                return jugadorEquipo;
            }
            const numeroCamiseta = jugadorEquipo.configuracion.numero_camiseta;
            const jugadorActualizado = await JugadorEquipo_model_1.default.findOneAndUpdate({ id_equipo: idEquipo, id_jugador: idJugador }, { estado: 'inactivo', fecha_baja: new Date() }, { new: true });
            // Separar las actualizaciones para evitar conflictos
            await Equipo_1.default.findByIdAndUpdate(idEquipo, {
                $pull: { 'numeros_camiseta.ocupados': { id_jugador: idJugador } }
            });
            await Equipo_1.default.findByIdAndUpdate(idEquipo, {
                $addToSet: { 'numeros_camiseta.disponibles': numeroCamiseta }
            });
            await Usuario_model_1.default.findByIdAndUpdate(idJugador, {
                $set: {
                    'datos_especificos.equipo_actual.estado': "inactivo"
                }
            });
            return jugadorActualizado;
        }
        catch (error) {
            throw error;
        }
    }
    // Agrega o actualiza a un jugador en un equipo con configuración específica
    static async altaJugadorEquipo(idEquipo, idJugador, payload) {
        try {
            const { ...confi } = payload;
            const configuracion = confi.configuracion;
            const equipo = await Equipo_1.default.findById(idEquipo);
            if (!equipo) {
                throw new Error('Equipo no encontrado');
            }
            const jugador = await Usuario_model_1.default.findById(idJugador);
            if (!jugador) {
                throw new Error('Jugador no encontrado');
            }
            const numeroDisponible = equipo.numeros_camiseta.disponibles.includes(configuracion.numero_camiseta);
            const numeroOcupado = equipo.numeros_camiseta.ocupados.some((ocupado) => ocupado.numero === configuracion.numero_camiseta && ocupado.estado === 'activo');
            const numeroRetirado = equipo.numeros_camiseta.numeros_retirados.includes(configuracion.numero_camiseta);
            if (!numeroDisponible || numeroOcupado || numeroRetirado) {
                throw new Error(`El número ${configuracion.numero_camiseta} no está disponible`);
            }
            const relacionExistente = await JugadorEquipo_model_1.default.findOne({
                id_jugador: idJugador,
                estado: 'activo'
            });
            if (relacionExistente && relacionExistente.id_equipo.toString() !== idEquipo) {
                throw new Error('El jugador ya pertenece a otro equipo activo');
            }
            const jugadorEquipoExistente = await JugadorEquipo_model_1.default.findOne({
                id_equipo: idEquipo,
                id_jugador: idJugador
            });
            let jugadorEquipo;
            if (jugadorEquipoExistente) {
                jugadorEquipo = await JugadorEquipo_model_1.default.findByIdAndUpdate(jugadorEquipoExistente._id, {
                    $set: {
                        estado: 'activo',
                        fecha_inscripcion: new Date(),
                        fecha_baja: null,
                        configuracion: {
                            ...configuracion,
                        }
                    },
                    $push: {
                        historial_numeros: {
                            numero: configuracion.numero_camiseta,
                            temporada: new Date().getFullYear().toString(),
                            fecha_asignacion: new Date()
                        }
                    }
                }, { new: true });
            }
            else {
                jugadorEquipo = new JugadorEquipo_model_1.default({
                    id_equipo: idEquipo,
                    id_jugador: idJugador,
                    fecha_inscripcion: new Date(),
                    estado: 'activo',
                    configuracion: {
                        ...configuracion
                    },
                    estadisticas: {
                        partidos_jugados: 0,
                        goles: 0,
                        asistencias: 0,
                        faltas: 0,
                        tarjetas_amarillas: 0,
                        tarjetas_rojas: 0,
                        minutos_jugados: 0
                    },
                    historial_numeros: [{
                            numero: configuracion.numero_camiseta,
                            temporada: new Date().getFullYear().toString(),
                            fecha_asignacion: new Date()
                        }]
                });
                await jugadorEquipo.save();
            }
            // Separar las actualizaciones para evitar conflictos
            await Equipo_1.default.findByIdAndUpdate(idEquipo, {
                $pull: { 'numeros_camiseta.disponibles': configuracion.numero_camiseta }
            });
            await Equipo_1.default.findByIdAndUpdate(idEquipo, {
                $push: {
                    'numeros_camiseta.ocupados': {
                        numero: configuracion.numero_camiseta,
                        id_jugador: idJugador,
                        fecha_asignacion: new Date(),
                        estado: 'activo'
                    }
                }
            });
            await Usuario_model_1.default.findByIdAndUpdate(idJugador, {
                $set: {
                    'datos_especificos.equipo_actual': {
                        id_equipo: idEquipo,
                        nombre_equipo: equipo.nombre_equipo,
                        estado: 'activo'
                    }
                }
            });
            return jugadorEquipo;
        }
        catch (error) {
            throw error;
        }
    }
    // Transfiere un jugador de un equipo a otro, actualizando todas las relaciones
    static async cambiarEquipoJugador(idJugador, idNuevoEquipo, payload) {
        try {
            const relacionActual = await JugadorEquipo_model_1.default.findOne({
                id_jugador: idJugador,
                estado: 'activo'
            });
            let numeroAnterior = null;
            if (relacionActual) {
                const idEquipoActual = relacionActual.id_equipo;
                numeroAnterior = relacionActual.configuracion.numero_camiseta;
                // Separar las actualizaciones
                await Equipo_1.default.findByIdAndUpdate(idEquipoActual, {
                    $pull: { 'numeros_camiseta.ocupados': { id_jugador: idJugador } }
                });
                await Equipo_1.default.findByIdAndUpdate(idEquipoActual, {
                    $addToSet: { 'numeros_camiseta.disponibles': numeroAnterior }
                });
                await JugadorEquipo_model_1.default.findByIdAndUpdate(relacionActual._id, {
                    estado: 'inactivo',
                    fecha_baja: new Date()
                });
                await Usuario_model_1.default.findByIdAndUpdate(idJugador, {
                    $set: {
                        'datos_especificos.equipo_actual': null
                    }
                });
            }
            const nuevaRelacion = await this.altaJugadorEquipo(idNuevoEquipo, idJugador, payload);
            return nuevaRelacion;
        }
        catch (error) {
            throw error;
        }
    }
    // Cambia el número de camiseta de un jugador en su equipo actual
    static async cambiarNumeroCamiseta(idEquipo, idJugador, nuevoNumero) {
        try {
            const equipo = await Equipo_1.default.findById(idEquipo);
            if (!equipo) {
                throw new Error('Equipo no encontrado');
            }
            const numeroDisponible = equipo.numeros_camiseta.disponibles.includes(nuevoNumero);
            const numeroOcupado = equipo.numeros_camiseta.ocupados.some((ocupado) => ocupado.numero === nuevoNumero && ocupado.estado === 'activo');
            const numeroRetirado = equipo.numeros_camiseta.numeros_retirados.includes(nuevoNumero);
            if (!numeroDisponible || numeroOcupado || numeroRetirado) {
                throw new Error(`El número ${nuevoNumero} no está disponible`);
            }
            console.log(idJugador);
            const jugadorEquipo = await JugadorEquipo_model_1.default.findOne({
                id_equipo: idEquipo,
                id_jugador: idJugador,
                // estado: 'activo'
            });
            if (!jugadorEquipo) {
                throw new Error('Jugador no encontrado en el equipo');
            }
            const numeroAnterior = jugadorEquipo.configuracion.numero_camiseta;
            // 1. Actualizar el jugador-equipo
            await JugadorEquipo_model_1.default.findByIdAndUpdate(jugadorEquipo._id, {
                $set: { 'configuracion.numero_camiseta': nuevoNumero },
                $push: {
                    historial_numeros: {
                        numero: nuevoNumero,
                        temporada: new Date().getFullYear().toString(),
                        fecha_asignacion: new Date(),
                        fecha_cambio: new Date()
                    }
                }
            });
            // 2. Liberar el número anterior del equipo (separar operaciones)
            await Equipo_1.default.findByIdAndUpdate(idEquipo, {
                $pull: { 'numeros_camiseta.ocupados': { id_jugador: idJugador } }
            });
            // 3. Agregar el número anterior a disponibles
            await Equipo_1.default.findByIdAndUpdate(idEquipo, {
                $addToSet: { 'numeros_camiseta.disponibles': numeroAnterior }
            });
            // 4. Quitar el nuevo número de disponibles
            await Equipo_1.default.findByIdAndUpdate(idEquipo, {
                $pull: { 'numeros_camiseta.disponibles': nuevoNumero }
            });
            // 5. Agregar el nuevo número a ocupados
            await Equipo_1.default.findByIdAndUpdate(idEquipo, {
                $push: {
                    'numeros_camiseta.ocupados': {
                        numero: nuevoNumero,
                        id_jugador: idJugador,
                        fecha_asignacion: new Date(),
                        estado: 'activo'
                    }
                }
            });
            return await JugadorEquipo_model_1.default.findById(jugadorEquipo._id);
        }
        catch (error) {
            throw error;
        }
    }
    // Obtiene la lista de números de camiseta disponibles en un equipo
    static async obtenerNumerosDisponibles(idEquipo) {
        const equipo = await Equipo_1.default.findById(idEquipo)
            .select('numeros_camiseta')
            .lean();
        if (!equipo) {
            return [];
        }
        const ocupadosActivos = equipo.numeros_camiseta.ocupados
            .filter((ocupado) => ocupado.estado === 'activo')
            .map((ocupado) => ocupado.numero);
        const disponibles = equipo.numeros_camiseta.disponibles.filter((numero) => !ocupadosActivos.includes(numero) &&
            !equipo.numeros_camiseta.numeros_retirados.includes(numero));
        return disponibles;
    }
    // Retira permanentemente un número de camiseta de un equipo (no se puede reutilizar)
    static async retirarNumero(idEquipo, numero) {
        try {
            const equipo = await Equipo_1.default.findById(idEquipo);
            const numeroOcupado = equipo?.numeros_camiseta.ocupados.some((ocupado) => ocupado.numero === numero && ocupado.estado === 'activo');
            if (numeroOcupado) {
                throw new Error(`El número ${numero} está actualmente ocupado`);
            }
            // Separar las operaciones para evitar conflictos
            await Equipo_1.default.findByIdAndUpdate(idEquipo, {
                $pull: { 'numeros_camiseta.disponibles': numero }
            });
            await Equipo_1.default.findByIdAndUpdate(idEquipo, {
                $pull: { 'numeros_camiseta.ocupados': { numero: numero } }
            });
            const equipoActualizado = await Equipo_1.default.findByIdAndUpdate(idEquipo, {
                $addToSet: { 'numeros_camiseta.numeros_retirados': numero }
            }, { new: true });
            return equipoActualizado;
        }
        catch (error) {
            throw error;
        }
    }
    // Obtiene el historial completo de equipos en los que ha estado un jugador
    static async obtenerHistorialEquipos(idJugador) {
        return JugadorEquipo_model_1.default.find({
            id_jugador: idJugador
        })
            .populate('id_equipo')
            .sort({ fecha_inscripcion: -1 })
            .lean();
    }
    // =====================================================
    // EDITAR CONFIGURACIÓN DE JUGADOR EN EQUIPO
    // =====================================================
    static async editarJugadorEquipo(idJugadorEquipo, payload) {
        try {
            // 1. Buscar la relación existente
            const jugadorEquipoExistente = await JugadorEquipo_model_1.default.findById(idJugadorEquipo);
            if (!jugadorEquipoExistente) {
                throw new Error('Relación jugador-equipo no encontrada');
            }
            const idEquipoOriginal = jugadorEquipoExistente.id_equipo.toString();
            const idJugador = jugadorEquipoExistente.id_jugador.toString();
            const idNuevoEquipo = payload.id_equipo || idEquipoOriginal;
            const numeroNuevo = payload.configuracion?.numero_camiseta;
            const numeroOriginal = jugadorEquipoExistente.configuracion.numero_camiseta;
            const estadoActual = jugadorEquipoExistente.estado;
            // 2. Verificar si está cambiando de equipo
            const estaCambiandoEquipo = idEquipoOriginal !== idNuevoEquipo;
            if (estaCambiandoEquipo) {
                // 2a. Cambio de equipo - dar de baja del equipo anterior
                await this.bajaJugadorEquipo(idEquipoOriginal, idJugador);
                // 2b. Dar de alta en el nuevo equipo
                const nuevaRelacion = await this.altaJugadorEquipo(idNuevoEquipo, idJugador, payload);
                return nuevaRelacion;
            }
            else {
                // 3. Solo edición de configuración en el mismo equipo
                // 3a. Verificar si cambia el número de camiseta
                const estaCambiandoNumero = numeroNuevo && numeroNuevo !== numeroOriginal;
                if (estaCambiandoNumero) {
                    // Usar await aquí
                    await this.cambiarNumeroCamiseta(idEquipoOriginal, idJugador, numeroNuevo);
                }
                // 3b. Actualizar la configuración (excluyendo número de camiseta si ya fue cambiado)
                const updateData = {
                    estado: payload.estado || jugadorEquipoExistente.estado
                };
                if (payload.estado == 'activo' && estadoActual == 'inactivo') {
                    await Usuario_model_1.default.findByIdAndUpdate(idJugador, {
                        $set: {
                            'datos_especificos.equipo_actual.estado': "activo"
                        }
                    });
                    updateData.fecha_baja = null;
                }
                // Solo actualizar configuración si no estamos cambiando el número
                if (!estaCambiandoNumero) {
                    updateData.configuracion = {
                        ...jugadorEquipoExistente.configuracion,
                        ...payload.configuracion
                    };
                }
                else {
                    // Si ya cambiamos el número, mantener el nuevo número
                    updateData.configuracion = {
                        ...jugadorEquipoExistente.configuracion,
                        ...payload.configuracion,
                        numero_camiseta: numeroNuevo
                    };
                }
                // Agregar estadísticas si están en el payload
                if (payload.estadisticas) {
                    updateData.estadisticas = {
                        ...jugadorEquipoExistente.estadisticas,
                        ...payload.estadisticas
                    };
                }
                // Agregar historial de números si está en el payload
                if (payload.historial_numeros) {
                    updateData.historial_numeros = payload.historial_numeros;
                }
                const jugadorEquipoActualizado = await JugadorEquipo_model_1.default.findByIdAndUpdate(idJugadorEquipo, { $set: updateData }, { new: true, runValidators: true })
                    .populate('id_equipo')
                    .populate('id_jugador');
                return jugadorEquipoActualizado;
            }
        }
        catch (error) {
            console.error('Error en editarJugadorEquipo:', error);
            throw error;
        }
    }
    // =====================================================
    // OBTENER JUGADOR-EQUIPO POR ID
    // =====================================================
    static async obtenerJugadorEquipoPorId(idJugadorEquipo) {
        try {
            const jugadorEquipo = await JugadorEquipo_model_1.default.findById(idJugadorEquipo)
                .populate({
                path: 'id_jugador',
                select: 'datos_personales datos_especificos'
            })
                .populate({
                path: 'id_equipo',
                select: 'nombre_equipo logo_url cantidad_jugadores max_jugadores'
            })
                .lean();
            if (!jugadorEquipo) {
                throw new Error('Relación jugador-equipo no encontrada');
            }
            return jugadorEquipo;
        }
        catch (error) {
            throw error;
        }
    }
}
exports.JugadorEquipoService = JugadorEquipoService;
