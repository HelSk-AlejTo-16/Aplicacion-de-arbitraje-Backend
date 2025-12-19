"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JugadorEquipoService = void 0;
const JugadorEquipo_model_1 = __importDefault(require("../../models/BD/relation/JugadorEquipo.model"));
const Equipo_1 = __importDefault(require("../../models/BD/Equipo"));
class JugadorEquipoService {
    // =====================================================
    // 1. OBTENER JUGADORES DE UN EQUIPO (PAGINADO + FILTROS)
    // =====================================================
    static async obtenerJugadoresPorEquipoPaginado(idEquipo, filtros = {}, opciones) {
        const query = {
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
            if (filtros.fecha_desde)
                query.fecha_inscripcion.$gte = filtros.fecha_desde;
            if (filtros.fecha_hasta)
                query.fecha_inscripcion.$lte = filtros.fecha_hasta;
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
        const sort = {
            createdAt: direccion
        };
        if (opciones.ordenarPor === 'numero') {
            sort['configuracion.numero_camiseta'] = direccion;
        }
        // ------------------ EJECUCIÓN ------------------
        const [data, total] = await Promise.all([
            JugadorEquipo_model_1.default.find(query)
                .populate({
                path: 'id_jugador',
                select: 'datos_personales categoria'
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
    // =====================================================
    // 2. OBTENER EQUIPO ACTUAL DE UN JUGADOR
    // =====================================================
    static async obtenerEquipoActualJugador(idJugador) {
        return JugadorEquipo_model_1.default.findOne({
            id_jugador: idJugador,
            estado: 'activo'
        })
            .populate('id_equipo')
            .lean();
    }
    // =====================================================
    // 3. DAR DE BAJA A UN JUGADOR
    // =====================================================
    static async bajaJugadorEquipo(idEquipo, idJugador) {
        return JugadorEquipo_model_1.default.findOneAndUpdate({ id_equipo: idEquipo, id_jugador: idJugador, estado: 'activo' }, { estado: 'inactivo', fecha_baja: new Date() }, { new: true });
    }
    // =====================================================
    // 4. DAR DE ALTA / EDITAR JUGADOR EN EQUIPO
    // =====================================================
    static async altaJugadorEquipo(idEquipo, idJugador, payload) {
        return JugadorEquipo_model_1.default.findOneAndUpdate({ id_equipo: idEquipo, id_jugador: idJugador }, {
            $set: {
                ...payload,
                estado: 'activo',
                fecha_inscripcion: new Date()
            }
        }, { upsert: true, new: true });
    }
    // =====================================================
    // 5. OBTENER NÚMEROS DISPONIBLES
    // =====================================================
    static async obtenerNumerosDisponibles(idEquipo) {
        const equipo = await Equipo_1.default.findById(idEquipo)
            .select('numeros_camiseta.disponibles')
            .lean();
        return equipo?.numeros_camiseta?.disponibles || [];
    }
}
exports.JugadorEquipoService = JugadorEquipoService;
