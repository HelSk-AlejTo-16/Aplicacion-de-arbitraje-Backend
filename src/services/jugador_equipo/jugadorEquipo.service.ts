import JugadorEquipo from '../../models/BD/relation/JugadorEquipo.model';
import Equipo from '../../models/BD/Equipo';
import Usuario, { IUsuario } from '../../models/BD/Usuario.model';

export interface FiltrosJugadorEquipo {
    estado?: 'activo' | 'lesionado' | 'suspendido' | 'inactivo';
    categoria?: string;
    numero_camiseta?: number;
    fecha_desde?: Date;
    fecha_hasta?: Date;
    search?: string;
}

export interface OpcionesPaginacion {
    pagina: number;
    limite: number;
    ordenarPor?: string;
    orden?: 'asc' | 'desc';
}

export class JugadorEquipoService {

    // =====================================================
    // 1. OBTENER JUGADORES DE UN EQUIPO (PAGINADO + FILTROS)
    // =====================================================
    static async obtenerJugadoresPorEquipoPaginado(
        idEquipo: string,
        filtros: FiltrosJugadorEquipo = {},
        opciones: OpcionesPaginacion
    ) {
        const query: any = {
            id_equipo: idEquipo
        };

        // ------------------ FILTROS ------------------
        if (filtros.estado) {
            query.estado = filtros.estado;
        }

        if (filtros.numero_camiseta) {
            query['configuracion.numero_camiseta'] = filtros.numero_camiseta;
        }

        if (filtros.fecha_desde || filtros.fecha_hasta) {
            query.fecha_inscripcion = {};
            if (filtros.fecha_desde) query.fecha_inscripcion.$gte = filtros.fecha_desde;
            if (filtros.fecha_hasta) query.fecha_inscripcion.$lte = filtros.fecha_hasta;
        }

        // Búsqueda por texto (nombre del jugador)
        if (filtros.search) {
            query.$or = [
                { 'jugador.datos_personales.nombre': { $regex: filtros.search, $options: 'i' } },
                { 'jugador.datos_personales.apellido_p': { $regex: filtros.search, $options: 'i' } },
                { 'jugador.datos_personales.apellido_m': { $regex: filtros.search, $options: 'i' } }
            ];
        }

        // ------------------ PAGINACIÓN ------------------
        const skip = (opciones.pagina - 1) * opciones.limite;
        const direccion = opciones.orden === 'desc' ? -1 : 1;

        const sort: any = {
            createdAt: direccion
        };

        if (opciones.ordenarPor === 'numero') {
            sort['configuracion.numero_camiseta'] = direccion;
        }

        // ------------------ EJECUCIÓN ------------------
        const [data, total] = await Promise.all([
            JugadorEquipo.find(query)
                .populate({
                    path: 'id_jugador',
                    select: 'datos_personales categoria'
                })
                .sort(sort)
                .skip(skip)
                .limit(opciones.limite)
                .lean(),
            JugadorEquipo.countDocuments(query)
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

    // =====================================================
    // 2. OBTENER EQUIPO ACTUAL DE UN JUGADOR
    // =====================================================
    static async obtenerEquipoActualJugador(idJugador: string) {
        return JugadorEquipo.findOne({
            id_jugador: idJugador,
            estado: 'activo'
        })
            .populate('id_equipo')
            .lean();
    }

    // =====================================================
    // 3. DAR DE BAJA A UN JUGADOR
    // =====================================================
    static async bajaJugadorEquipo(idEquipo: string, idJugador: string) {
        const session = await JugadorEquipo.startSession();
        session.startTransaction();

        try {
            // 1. Buscar la relación activa
            const jugadorEquipo = await JugadorEquipo.findOne({
                id_equipo: idEquipo,
                id_jugador: idJugador,
                estado: 'activo'
            }).session(session);

            if (!jugadorEquipo) {
                throw new Error('Jugador no encontrado en el equipo o ya está inactivo');
            }

            const numeroCamiseta = jugadorEquipo.configuracion.numero_camiseta;

            // 2. Actualizar relación a inactivo
            const jugadorActualizado = await JugadorEquipo.findOneAndUpdate(
                { id_equipo: idEquipo, id_jugador: idJugador },
                { estado: 'inactivo', fecha_baja: new Date() },
                { new: true, session }
            );

            // 3. Liberar el número en el equipo
            await Equipo.findByIdAndUpdate(
                idEquipo,
                {
                    $pull: { 'numeros_camiseta.ocupados': { id_jugador: idJugador } },
                    $addToSet: { 'numeros_camiseta.disponibles': numeroCamiseta }
                },
                { session }
            );

            // 4. Actualizar equipo actual del participante
            await Usuario.findByIdAndUpdate(
                idJugador,
                {
                    $set: {
                        'equipo_actual.id_equipo': null,
                        'equipo_actual.nombre_equipo': null,
                        'equipo_actual.estado': null
                    }
                },
                { session }
            );

            await session.commitTransaction();
            session.endSession();

            return jugadorActualizado;

        } catch (error) {
            await session.abortTransaction();
            session.endSession();
            throw error;
        }
    }

    // =====================================================
    // 4. DAR DE ALTA / EDITAR JUGADOR EN EQUIPO
    // =====================================================
    static async altaJugadorEquipo(
        idEquipo: string,
        idJugador: string,
        payload: any
    ) {
        const session = await JugadorEquipo.startSession();
        session.startTransaction();

        try {
            const { numero_camiseta, ...configuracion } = payload;

            // 1. Verificar que el número esté disponible
            const equipo = await Equipo.findById(idEquipo).session(session);
            if (!equipo) {
                throw new Error('Equipo no encontrado');
            }

            // Verificar si el número está disponible
            const numeroDisponible = equipo.numeros_camiseta.disponibles.includes(numero_camiseta);
            const numeroOcupado = equipo.numeros_camiseta.ocupados.some(
                (ocupado: any) => ocupado.numero === numero_camiseta && ocupado.estado === 'activo'
            );
            const numeroRetirado = equipo.numeros_camiseta.numeros_retirados.includes(numero_camiseta);

            if (!numeroDisponible || numeroOcupado || numeroRetirado) {
                throw new Error(`El número ${numero_camiseta} no está disponible`);
            }

            // 2. Verificar si ya existe una relación activa con otro equipo
            const relacionExistente = await JugadorEquipo.findOne({
                id_jugador: idJugador,
                estado: 'activo'
            }).session(session);

            if (relacionExistente && relacionExistente.id_equipo.toString() !== idEquipo) {
                throw new Error('El jugador ya pertenece a otro equipo activo');
            }

            // 3. Crear/actualizar la relación JugadorEquipo
            const jugadorEquipo = await JugadorEquipo.findOneAndUpdate(
                { id_equipo: idEquipo, id_jugador: idJugador },
                {
                    $set: {
                        estado: 'activo',
                        fecha_inscripcion: new Date(),
                        fecha_baja: null,
                        configuracion: {
                            ...configuracion,
                            numero_camiseta
                        }
                    },
                    $push: {
                        historial_numeros: {
                            numero: numero_camiseta,
                            temporada: new Date().getFullYear().toString(),
                            fecha_asignacion: new Date()
                        }
                    }
                },
                { upsert: true, new: true, session }
            );

            // 4. Actualizar el equipo: marcar número como ocupado
            await Equipo.findByIdAndUpdate(
                idEquipo,
                {
                    $pull: { 'numeros_camiseta.disponibles': numero_camiseta },
                    $push: {
                        'numeros_camiseta.ocupados': {
                            numero: numero_camiseta,
                            id_jugador: idJugador,
                            fecha_asignacion: new Date(),
                            estado: 'activo'
                        }
                    }
                },
                { session }
            );

            // 5. Actualizar el equipo actual del participante
            await Usuario.findByIdAndUpdate(
                idJugador,
                {
                    $set: {
                        'equipo_actual.id_equipo': idEquipo,
                        'equipo_actual.nombre_equipo': equipo.nombre_equipo,
                        'equipo_actual.estado': 'activo'
                    }
                },
                { session }
            );

            await session.commitTransaction();
            session.endSession();

            return jugadorEquipo;

        } catch (error) {
            await session.abortTransaction();
            session.endSession();
            throw error;
        }
    }

    // =====================================================
    // 5. CAMBIAR DE EQUIPO A UN JUGADOR
    // =====================================================
    static async cambiarEquipoJugador(
        idJugador: string,
        idNuevoEquipo: string,
        payload: any
    ) {
        const session = await JugadorEquipo.startSession();
        session.startTransaction();

        try {
            // 1. Buscar equipo actual activo del jugador
            const relacionActual = await JugadorEquipo.findOne({
                id_jugador: idJugador,
                estado: 'activo'
            }).session(session);

            let numeroAnterior = null;

            // 2. Si existe relación actual, darla de baja
            if (relacionActual) {
                const idEquipoActual = relacionActual.id_equipo;
                numeroAnterior = relacionActual.configuracion.numero_camiseta;

                // Liberar número en equipo anterior
                await Equipo.findByIdAndUpdate(
                    idEquipoActual,
                    {
                        $pull: { 'numeros_camiseta.ocupados': { id_jugador: idJugador } },
                        $addToSet: { 'numeros_camiseta.disponibles': numeroAnterior }
                    },
                    { session }
                );

                // Marcar relación como inactiva
                await JugadorEquipo.findByIdAndUpdate(
                    relacionActual._id,
                    {
                        estado: 'inactivo',
                        fecha_baja: new Date()
                    },
                    { session }
                );
            }

            // 3. Dar de alta en el nuevo equipo (reutiliza la lógica de alta)
            const nuevaRelacion = await this.altaJugadorEquipo(idNuevoEquipo, idJugador, payload);

            await session.commitTransaction();
            session.endSession();

            return nuevaRelacion;

        } catch (error) {
            await session.abortTransaction();
            session.endSession();
            throw error;
        }
    }

    // =====================================================
    // 6. CAMBIAR NÚMERO DE CAMISETA
    // =====================================================
    // =====================================================
    // 6. CAMBIAR NÚMERO DE CAMISETA
    // =====================================================
    static async cambiarNumeroCamiseta(
        idEquipo: string,
        idJugador: string,
        nuevoNumero: number
    ) {
        const session = await JugadorEquipo.startSession();
        session.startTransaction();

        try {
            // 1. Verificar disponibilidad del nuevo número
            const equipo = await Equipo.findById(idEquipo).session(session);
            if (!equipo) {
                throw new Error('Equipo no encontrado');
            }

            const numeroDisponible = equipo.numeros_camiseta.disponibles.includes(nuevoNumero);
            const numeroOcupado = equipo.numeros_camiseta.ocupados.some(
                (ocupado: any) => ocupado.numero === nuevoNumero && ocupado.estado === 'activo'
            );
            const numeroRetirado = equipo.numeros_camiseta.numeros_retirados.includes(nuevoNumero);

            if (!numeroDisponible || numeroOcupado || numeroRetirado) {
                throw new Error(`El número ${nuevoNumero} no está disponible`);
            }

            // 2. Obtener relación actual
            const jugadorEquipo = await JugadorEquipo.findOne({
                id_equipo: idEquipo,
                id_jugador: idJugador,
                estado: 'activo'
            }).session(session);

            if (!jugadorEquipo) {
                throw new Error('Jugador no encontrado en el equipo');
            }

            const numeroAnterior = jugadorEquipo.configuracion.numero_camiseta;

            // 3. Actualizar historial del número anterior y configurar nuevo número
            await JugadorEquipo.findByIdAndUpdate(
                jugadorEquipo._id,
                {
                    $set: { 'configuracion.numero_camiseta': nuevoNumero },
                    $push: {
                        historial_numeros: {
                            numero: nuevoNumero,
                            temporada: new Date().getFullYear().toString(),
                            fecha_asignacion: new Date(),
                            fecha_cambio: new Date()
                        }
                    }
                },
                { session }
            );

            // 4. Actualizar números en el equipo - CORREGIDO
            await Equipo.findByIdAndUpdate(
                idEquipo,
                {
                    // Usar un solo $pull combinado
                    $pull: {
                        'numeros_camiseta.ocupados': { id_jugador: idJugador },
                        'numeros_camiseta.disponibles': nuevoNumero
                    },
                    // Agregar número anterior a disponibles
                    $addToSet: { 'numeros_camiseta.disponibles': numeroAnterior },
                    // Agregar nuevo número a ocupados
                    $push: {
                        'numeros_camiseta.ocupados': {
                            numero: nuevoNumero,
                            id_jugador: idJugador,
                            fecha_asignacion: new Date(),
                            estado: 'activo'
                        }
                    }
                },
                { session }
            );

            await session.commitTransaction();
            session.endSession();

            return await JugadorEquipo.findById(jugadorEquipo._id).session(null);

        } catch (error) {
            await session.abortTransaction();
            session.endSession();
            throw error;
        }
    }
    // =====================================================
    // 7. OBTENER NÚMEROS DISPONIBLES
    // =====================================================
    static async obtenerNumerosDisponibles(idEquipo: string) {
        const equipo = await Equipo.findById(idEquipo)
            .select('numeros_camiseta')
            .lean();

        if (!equipo) {
            return [];
        }

        // Filtrar números que estén en disponibles y no en ocupados activos o retirados
        const ocupadosActivos = equipo.numeros_camiseta.ocupados
            .filter((ocupado: any) => ocupado.estado === 'activo')
            .map((ocupado: any) => ocupado.numero);

        const disponibles = equipo.numeros_camiseta.disponibles.filter(
            (numero: number) =>
                !ocupadosActivos.includes(numero) &&
                !equipo.numeros_camiseta.numeros_retirados.includes(numero)
        );

        return disponibles;
    }

    // =====================================================
    // 8. RETIRAR NÚMERO DE CAMISETA
    // =====================================================
    static async retirarNumero(idEquipo: string, numero: number) {
        const session = await Equipo.startSession();
        session.startTransaction();

        try {
            const equipo = await Equipo.findById(idEquipo).session(session);

            // Verificar que el número no esté ocupado actualmente
            const numeroOcupado = equipo?.numeros_camiseta.ocupados.some(
                (ocupado: any) => ocupado.numero === numero && ocupado.estado === 'activo'
            );

            if (numeroOcupado) {
                throw new Error(`El número ${numero} está actualmente ocupado`);
            }

            // Marcar número como retirado
            const equipoActualizado = await Equipo.findByIdAndUpdate(
                idEquipo,
                {
                    $pull: {
                        'numeros_camiseta.disponibles': numero,
                        'numeros_camiseta.ocupados': { numero: numero }
                    },
                    $addToSet: { 'numeros_camiseta.numeros_retirados': numero }
                },
                { new: true, session }
            );

            await session.commitTransaction();
            session.endSession();

            return equipoActualizado;

        } catch (error) {
            await session.abortTransaction();
            session.endSession();
            throw error;
        }
    }
}