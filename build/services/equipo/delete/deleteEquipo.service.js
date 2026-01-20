"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Equipo_1 = __importDefault(require("../../../models/BD/Equipo"));
const mongoose_1 = require("mongoose");
class EliminarEquipoService {
    /**
     * Desactiva un equipo (soft delete)
     * Marca el estado como 'inactivo'
     */
    async desactivarEquipo(identificador) {
        const esObjectIdValido = mongoose_1.Types.ObjectId.isValid(identificador);
        const query = {
            $or: [
                { clave_organizacion: identificador.toUpperCase() },
                { nombre_equipo: { $regex: new RegExp(`^${identificador}$`, 'i') } }
            ]
        };
        if (esObjectIdValido) {
            query.$or.push({ _id: identificador });
        }
        const equipo = await Equipo_1.default.findOne(query);
        if (!equipo) {
            throw new Error('Equipo no encontrado');
        }
        if (equipo.estado === 'inactivo') {
            throw new Error('El equipo ya está desactivado');
        }
        console.log('====================================');
        console.log('SERVICIO: Desactivando equipo:', equipo.nombre_equipo);
        console.log('SERVICIO: Clave:', equipo.clave_organizacion);
        console.log('====================================');
        equipo.estado = 'inactivo';
        equipo.fecha_eliminacion = new Date();
        await equipo.save();
        return equipo;
    }
    /**
     * Reactiva un equipo desactivado
     * Solo funciona si no han pasado 30 días
     */
    async reactivarEquipo(identificador) {
        const esObjectIdValido = mongoose_1.Types.ObjectId.isValid(identificador);
        const query = {
            $or: [
                { clave_organizacion: identificador.toUpperCase() },
                { nombre_equipo: { $regex: new RegExp(`^${identificador}$`, 'i') } }
            ]
        };
        if (esObjectIdValido) {
            query.$or.push({ _id: identificador });
        }
        const equipo = await Equipo_1.default.findOne(query);
        if (!equipo) {
            throw new Error('Equipo no encontrado');
        }
        if (equipo.estado === 'activo') {
            throw new Error('El equipo ya está activo');
        }
        const fechaEliminacion = equipo.fecha_eliminacion;
        if (fechaEliminacion) {
            const diasTranscurridos = this.calcularDiasDesdeEliminacion(fechaEliminacion);
            if (diasTranscurridos >= 30) {
                throw new Error('Han pasado más de 30 días. El equipo no puede ser reactivado');
            }
        }
        equipo.estado = 'activo';
        equipo.fecha_eliminacion = undefined;
        await equipo.save();
        return equipo;
    }
    /**
     * Elimina permanentemente un equipo (hard delete)
     * Solo elimina equipos inactivos con más de 30 días
     */
    async eliminarPermanentemente(identificador) {
        const esObjectIdValido = mongoose_1.Types.ObjectId.isValid(identificador);
        const query = {
            $or: [
                { clave_organizacion: identificador.toUpperCase() },
                { nombre_equipo: { $regex: new RegExp(`^${identificador}$`, 'i') } }
            ]
        };
        if (esObjectIdValido) {
            query.$or.push({ _id: identificador });
        }
        const equipo = await Equipo_1.default.findOne(query);
        if (!equipo) {
            throw new Error('Equipo no encontrado');
        }
        if (equipo.estado !== 'inactivo') {
            throw new Error('Solo se pueden eliminar equipos inactivos');
        }
        const fechaEliminacion = equipo.fecha_eliminacion;
        if (!fechaEliminacion) {
            throw new Error('El equipo no tiene fecha de eliminación registrada');
        }
        const diasTranscurridos = this.calcularDiasDesdeEliminacion(fechaEliminacion);
        if (diasTranscurridos < 30) {
            throw new Error(`Faltan ${30 - diasTranscurridos} días para poder eliminar permanentemente`);
        }
        const nombreEquipo = equipo.nombre_equipo;
        const claveOrganizacion = equipo.clave_organizacion;
        await Equipo_1.default.findByIdAndDelete(equipo._id);
        return {
            message: `Equipo ${claveOrganizacion} eliminado permanentemente`,
            nombre_equipo: nombreEquipo,
            clave_organizacion: claveOrganizacion
        };
    }
    /**
     * Tarea programada: Elimina automáticamente equipos inactivos con más de 30 días
     */
    async eliminarEquiposVencidos() {
        const hace30Dias = new Date();
        hace30Dias.setDate(hace30Dias.getDate() - 30);
        const equiposAEliminar = await Equipo_1.default.find({
            estado: 'inactivo',
            fecha_eliminacion: { $lte: hace30Dias }
        });
        const equiposEliminados = [];
        for (const equipo of equiposAEliminar) {
            equiposEliminados.push({
                clave_organizacion: equipo.clave_organizacion,
                nombre_equipo: equipo.nombre_equipo
            });
            await Equipo_1.default.findByIdAndDelete(equipo._id);
        }
        console.log(`CRON JOB: Eliminados ${equiposEliminados.length} equipos vencidos`);
        return {
            eliminados: equiposEliminados.length,
            equipos: equiposEliminados
        };
    }
    /**
     * Obtiene equipos próximos a eliminarse (entre 25 y 30 días)
     */
    async obtenerEquiposProximosAEliminar() {
        const hace25Dias = new Date();
        hace25Dias.setDate(hace25Dias.getDate() - 25);
        const hace30Dias = new Date();
        hace30Dias.setDate(hace30Dias.getDate() - 30);
        return await Equipo_1.default.find({
            estado: 'inactivo',
            fecha_eliminacion: {
                $gte: hace30Dias,
                $lte: hace25Dias
            }
        });
    }
    /**
     * Obtiene estadísticas de eliminación
     */
    async obtenerEstadisticasEliminacion() {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        const totalInactivos = await Equipo_1.default.countDocuments({ estado: 'inactivo' });
        const porEstado = await Equipo_1.default.aggregate([
            {
                $group: {
                    _id: '$estado',
                    count: { $sum: 1 }
                }
            }
        ]);
        const proximosAEliminar = await Equipo_1.default.countDocuments({
            estado: 'inactivo',
            fecha_eliminacion: {
                $gte: new Date(hoy.getTime() - (5 * 24 * 60 * 60 * 1000)),
                $lte: hoy
            }
        });
        const manana = new Date(hoy);
        manana.setDate(manana.getDate() + 1);
        const eliminadosHoy = await Equipo_1.default.countDocuments({
            estado: 'inactivo',
            fecha_eliminacion: {
                $gte: hoy,
                $lt: manana
            }
        });
        const estadoStats = {
            activo: 0,
            inactivo: 0,
            suspendido: 0
        };
        porEstado.forEach(item => {
            estadoStats[item._id] = item.count;
        });
        return {
            total_inactivos: totalInactivos,
            por_estado: estadoStats,
            proximos_a_eliminar: proximosAEliminar,
            eliminados_hoy: eliminadosHoy
        };
    }
    /**
     * Obtiene información de estado de eliminación de un equipo
     */
    async obtenerEstadoEliminacion(identificador) {
        const esObjectIdValido = mongoose_1.Types.ObjectId.isValid(identificador);
        const query = {
            $or: [
                { clave_organizacion: identificador.toUpperCase() },
                { nombre_equipo: { $regex: new RegExp(`^${identificador}$`, 'i') } }
            ]
        };
        if (esObjectIdValido) {
            query.$or.push({ _id: identificador });
        }
        const equipo = await Equipo_1.default.findOne(query);
        if (!equipo) {
            throw new Error('Equipo no encontrado');
        }
        const respuestaBase = {
            estado: equipo.estado,
            nombre_equipo: equipo.nombre_equipo,
            clave_organizacion: equipo.clave_organizacion
        };
        const fechaEliminacion = equipo.fecha_eliminacion;
        if (equipo.estado !== 'inactivo' || !fechaEliminacion) {
            return respuestaBase;
        }
        const diasTranscurridos = this.calcularDiasDesdeEliminacion(fechaEliminacion);
        const diasRestantes = Math.max(0, 30 - diasTranscurridos);
        return {
            ...respuestaBase,
            fecha_eliminacion: fechaEliminacion,
            dias_transcurridos: diasTranscurridos,
            dias_restantes: diasRestantes
        };
    }
    calcularDiasDesdeEliminacion(fechaEliminacion) {
        const ahora = new Date();
        const diferencia = ahora.getTime() - fechaEliminacion.getTime();
        return Math.floor(diferencia / (1000 * 60 * 60 * 24));
    }
}
exports.default = new EliminarEquipoService();
