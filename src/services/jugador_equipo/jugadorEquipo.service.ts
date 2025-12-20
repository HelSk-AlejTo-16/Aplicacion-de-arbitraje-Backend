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

    // Obtiene la lista paginada de jugadores en un equipo con filtros aplicados
    static async obtenerJugadoresPorEquipoPaginado(
        idEquipo: string,
        filtros: FiltrosJugadorEquipo = {},
        opciones: OpcionesPaginacion
    ) {
        const query: any = {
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
            if (filtros.fecha_desde) query.fecha_inscripcion.$gte = filtros.fecha_desde;
            if (filtros.fecha_hasta) query.fecha_inscripcion.$lte = filtros.fecha_hasta;
        }

        if (filtros.search) {
            const jugadores = await Usuario.find({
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

        const sort: any = {
            createdAt: direccion
        };

        if (opciones.ordenarPor === 'numero') {
            sort['configuracion.numero_camiseta'] = direccion;
        }

        const [data, total] = await Promise.all([
            JugadorEquipo.find(query)
                .populate({
                    path: 'id_jugador',
                    select: 'datos_personales categoria'
                })
                .populate({
                    path: 'id_equipo',
                    select: 'nombre_equipo'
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

    // Obtiene el equipo actual activo de un jugador específico
    static async obtenerEquipoActualJugador(idJugador: string) {
        return JugadorEquipo.findOne({
            id_jugador: idJugador,
            estado: 'activo'
        })
            .populate('id_equipo')
            .populate('id_jugador')
            .lean();
    }

    // Da de baja a un jugador de un equipo, marcándolo como inactivo
    static async bajaJugadorEquipo(idEquipo: string, idJugador: string) {
        try {
            const jugadorEquipo = await JugadorEquipo.findOne({
                id_equipo: idEquipo,
                id_jugador: idJugador,
                estado: 'activo'
            });

            if (!jugadorEquipo) {
                throw new Error('Jugador no encontrado en el equipo o ya está inactivo');
            }

            const numeroCamiseta = jugadorEquipo.configuracion.numero_camiseta;

            const jugadorActualizado = await JugadorEquipo.findOneAndUpdate(
                { id_equipo: idEquipo, id_jugador: idJugador },
                { estado: 'inactivo', fecha_baja: new Date() },
                { new: true }
            );

            await Equipo.findByIdAndUpdate(
                idEquipo,
                {
                    $pull: { 'numeros_camiseta.ocupados': { id_jugador: idJugador } },
                    $addToSet: { 'numeros_camiseta.disponibles': numeroCamiseta }
                }
            );

            await Usuario.findByIdAndUpdate(
                idJugador,
                {
                    $set: {
                        'datos_especificos.equipo_actual': null
                    }
                }
            );

            return jugadorActualizado;

        } catch (error) {
            throw error;
        }
    }

    // Agrega o actualiza a un jugador en un equipo con configuración específica
    static async altaJugadorEquipo(
        idEquipo: string,
        idJugador: string,
        payload: any
    ) {
        try {
            const { ...confi } = payload;
            const configuracion: any = confi.configuracion;

            const equipo = await Equipo.findById(idEquipo);
            if (!equipo) {
                throw new Error('Equipo no encontrado');
            }

            const jugador = await Usuario.findById(idJugador);
            if (!jugador) {
                throw new Error('Jugador no encontrado');
            }

            const numeroDisponible = equipo.numeros_camiseta.disponibles.includes(configuracion.numero_camiseta);
            const numeroOcupado = equipo.numeros_camiseta.ocupados.some(
                (ocupado: any) => ocupado.numero === configuracion.numero_camiseta && ocupado.estado === 'activo'
            );
            const numeroRetirado = equipo.numeros_camiseta.numeros_retirados.includes(configuracion.numero_camiseta);

            if (!numeroDisponible || numeroOcupado || numeroRetirado) {
                throw new Error(`El número ${configuracion.numero_camiseta} no está disponible`);
            }

            const relacionExistente = await JugadorEquipo.findOne({
                id_jugador: idJugador,
                estado: 'activo'
            });

            if (relacionExistente && relacionExistente.id_equipo.toString() !== idEquipo) {
                throw new Error('El jugador ya pertenece a otro equipo activo');
            }

            const jugadorEquipoExistente = await JugadorEquipo.findOne({
                id_equipo: idEquipo,
                id_jugador: idJugador
            });

            let jugadorEquipo;

            if (jugadorEquipoExistente) {
                jugadorEquipo = await JugadorEquipo.findByIdAndUpdate(
                    jugadorEquipoExistente._id,
                    {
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
                    },
                    { new: true }
                );
            } else {
                jugadorEquipo = new JugadorEquipo({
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

            await Equipo.findByIdAndUpdate(
                idEquipo,
                {
                    $pull: { 'numeros_camiseta.disponibles': configuracion.numero_camiseta },
                    $push: {
                        'numeros_camiseta.ocupados': {
                            numero: configuracion.numero_camiseta,
                            id_jugador: idJugador,
                            fecha_asignacion: new Date(),
                            estado: 'activo'
                        }
                    }
                }
            );

            await Usuario.findByIdAndUpdate(
                idJugador,
                {
                    $set: {
                        'datos_especificos.equipo_actual': {
                            id_equipo: idEquipo,
                            nombre_equipo: equipo.nombre_equipo,
                            estado: 'activo'
                        }
                    }
                }
            );

            return jugadorEquipo;

        } catch (error) {
            throw error;
        }
    }

    // Transfiere un jugador de un equipo a otro, actualizando todas las relaciones
    static async cambiarEquipoJugador(
        idJugador: string,
        idNuevoEquipo: string,
        payload: any
    ) {
        try {
            const relacionActual = await JugadorEquipo.findOne({
                id_jugador: idJugador,
                estado: 'activo'
            });

            let numeroAnterior = null;

            if (relacionActual) {
                const idEquipoActual = relacionActual.id_equipo;
                numeroAnterior = relacionActual.configuracion.numero_camiseta;

                await Equipo.findByIdAndUpdate(
                    idEquipoActual,
                    {
                        $pull: { 'numeros_camiseta.ocupados': { id_jugador: idJugador } },
                        $addToSet: { 'numeros_camiseta.disponibles': numeroAnterior }
                    }
                );

                await JugadorEquipo.findByIdAndUpdate(
                    relacionActual._id,
                    {
                        estado: 'inactivo',
                        fecha_baja: new Date()
                    }
                );

                await Usuario.findByIdAndUpdate(
                    idJugador,
                    {
                        $set: {
                            'datos_especificos.equipo_actual': null
                        }
                    }
                );
            }

            const nuevaRelacion = await this.altaJugadorEquipo(idNuevoEquipo, idJugador, payload);

            return nuevaRelacion;

        } catch (error) {
            throw error;
        }
    }

    // Cambia el número de camiseta de un jugador en su equipo actual
    static async cambiarNumeroCamiseta(
        idEquipo: string,
        idJugador: string,
        nuevoNumero: number
    ) {
        try {
            const equipo = await Equipo.findById(idEquipo);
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

            const jugadorEquipo = await JugadorEquipo.findOne({
                id_equipo: idEquipo,
                id_jugador: idJugador,
                estado: 'activo'
            });

            if (!jugadorEquipo) {
                throw new Error('Jugador no encontrado en el equipo');
            }

            const numeroAnterior = jugadorEquipo.configuracion.numero_camiseta;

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
                }
            );

            await Equipo.findByIdAndUpdate(
                idEquipo,
                {
                    $pull: {
                        'numeros_camiseta.ocupados': { id_jugador: idJugador },
                        'numeros_camiseta.disponibles': nuevoNumero
                    },
                    $addToSet: { 'numeros_camiseta.disponibles': numeroAnterior },
                    $push: {
                        'numeros_camiseta.ocupados': {
                            numero: nuevoNumero,
                            id_jugador: idJugador,
                            fecha_asignacion: new Date(),
                            estado: 'activo'
                        }
                    }
                }
            );

            return await JugadorEquipo.findById(jugadorEquipo._id);

        } catch (error) {
            throw error;
        }
    }

    // Obtiene la lista de números de camiseta disponibles en un equipo
    static async obtenerNumerosDisponibles(idEquipo: string) {
        const equipo = await Equipo.findById(idEquipo)
            .select('numeros_camiseta')
            .lean();

        if (!equipo) {
            return [];
        }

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

    // Retira permanentemente un número de camiseta de un equipo (no se puede reutilizar)
    static async retirarNumero(idEquipo: string, numero: number) {
        try {
            const equipo = await Equipo.findById(idEquipo);

            const numeroOcupado = equipo?.numeros_camiseta.ocupados.some(
                (ocupado: any) => ocupado.numero === numero && ocupado.estado === 'activo'
            );

            if (numeroOcupado) {
                throw new Error(`El número ${numero} está actualmente ocupado`);
            }

            const equipoActualizado = await Equipo.findByIdAndUpdate(
                idEquipo,
                {
                    $pull: {
                        'numeros_camiseta.disponibles': numero,
                        'numeros_camiseta.ocupados': { numero: numero }
                    },
                    $addToSet: { 'numeros_camiseta.numeros_retirados': numero }
                },
                { new: true }
            );

            return equipoActualizado;

        } catch (error) {
            throw error;
        }
    }

    // Obtiene el historial completo de equipos en los que ha estado un jugador
    static async obtenerHistorialEquipos(idJugador: string) {
        return JugadorEquipo.find({
            id_jugador: idJugador
        })
            .populate('id_equipo')
            .sort({ fecha_inscripcion: -1 })
            .lean();
    }

    // =====================================================
    // EDITAR CONFIGURACIÓN DE JUGADOR EN EQUIPO
    // =====================================================
    static async editarJugadorEquipo(
        idJugadorEquipo: string,
        payload: any
    ) {
        try {
            // 1. Buscar la relación existente
            const jugadorEquipoExistente = await JugadorEquipo.findById(idJugadorEquipo)
                .populate('id_equipo')
                .populate('id_jugador');

            if (!jugadorEquipoExistente) {
                throw new Error('Relación jugador-equipo no encontrada');
            }

            const idEquipoOriginal = jugadorEquipoExistente.id_equipo.toString();
            const idJugador = jugadorEquipoExistente.id_jugador.toString();
            const idNuevoEquipo = payload.id_equipo || idEquipoOriginal;
            const numeroNuevo = payload.configuracion?.numero_camiseta;
            const numeroOriginal = jugadorEquipoExistente.configuracion.numero_camiseta;

            // 2. Verificar si está cambiando de equipo
            const estaCambiandoEquipo = idEquipoOriginal !== idNuevoEquipo;

            if (estaCambiandoEquipo) {
                // 2a. Cambio de equipo - dar de baja del equipo anterior
                await this.bajaJugadorEquipo(idEquipoOriginal, idJugador);

                // 2b. Dar de alta en el nuevo equipo
                const nuevaRelacion = await this.altaJugadorEquipo(
                    idNuevoEquipo,
                    idJugador,
                    payload
                );

                return nuevaRelacion;
            } else {
                // 3. Solo edición de configuración en el mismo equipo
                const equipo = await Equipo.findById(idEquipoOriginal);

                // 3a. Verificar si cambia el número de camiseta
                const estaCambiandoNumero = numeroNuevo && numeroNuevo !== numeroOriginal;

                if (estaCambiandoNumero) {
                    this.cambiarNumeroCamiseta(idEquipoOriginal, idJugador, numeroNuevo);
                }

                // 3b. Actualizar la configuración
                const updateData = {
                    estado: payload.estado || jugadorEquipoExistente.estado,
                    configuracion: {
                        ...jugadorEquipoExistente.configuracion,
                        ...payload.configuracion
                    },
                    estadisticas: {
                        ...jugadorEquipoExistente.estadisticas,
                        ...payload.estadisticas
                    },
                    ...(payload.historial_numeros && {
                        historial_numeros: payload.historial_numeros
                    })
                };

                const jugadorEquipoActualizado = await JugadorEquipo.findByIdAndUpdate(
                    idJugadorEquipo,
                    { $set: updateData },
                    { new: true, runValidators: true }
                )
                    .populate('id_equipo')
                    .populate('id_jugador');

                return jugadorEquipoActualizado;
            }
        } catch (error) {
            throw error;
        }
    }

    // =====================================================
    // OBTENER JUGADOR-EQUIPO POR ID
    // =====================================================
    static async obtenerJugadorEquipoPorId(idJugadorEquipo: string) {
        try {
            const jugadorEquipo = await JugadorEquipo.findById(idJugadorEquipo)
                .populate({
                    path: 'id_jugador',
                    select: 'datos_personales categoria'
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
        } catch (error) {
            throw error;
        }
    }
}