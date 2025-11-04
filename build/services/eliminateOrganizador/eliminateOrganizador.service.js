"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// services/eliminarOrganizador/eliminarOrganizador.service.ts
const Organizador_1 = __importDefault(require("../../models/BD/Organizador"));
const mongoose_1 = require("mongoose");
class EliminarOrganizadorService {
    /**
     * Desactiva una cuenta (soft delete)
     * Marca el estado como 'inactivo' y registra fecha_eliminacion
     */
    async desactivarCuenta(identificador) {
        // 1. Verificar si el identificador tiene formato de ObjectId
        const esObjectIdValido = mongoose_1.Types.ObjectId.isValid(identificador);
        // 2. Construir la consulta dinámicamente
        const query = {
            $or: [
                { clave_organizacion: identificador }
            ]
        };
        if (esObjectIdValido) {
            query.$or.push({ _id: identificador });
        }
        // 3. Ejecutar la consulta robusta
        const organizador = await Organizador_1.default.findOne(query);
        if (!organizador) {
            throw new Error('Organizador no encontrado');
        }
        // Verificar si ya está inactivo
        if (organizador.estado === 'inactivo' && organizador.fecha_eliminacion) {
            throw new Error('La cuenta ya está desactivada');
        }
        console.log('====================================');
        console.log('SERVICIO: Ha entrado a desactivarCuenta');
        console.log('SERVICIO: El identificador recibido es:', identificador);
        console.log('SERVICIO: El tipo de identificador es:', typeof identificador);
        // Desactivar cuenta
        organizador.estado = 'inactivo';
        organizador.fecha_eliminacion = new Date();
        organizador.fecha_actualizacion = new Date();
        await organizador.save();
        return organizador;
    }
    /**
     * Reactiva una cuenta desactivada
     * Solo funciona si no han pasado 30 días
     */
    async reactivarCuenta(identificador) {
        const organizador = await Organizador_1.default.findOne({
            $or: [
                { _id: identificador },
                { clave_organizacion: identificador }
            ]
        });
        if (!organizador) {
            throw new Error('Organizador no encontrado');
        }
        // Verificar si está activo
        if (organizador.estado === 'activo') {
            throw new Error('La cuenta ya está activa');
        }
        // Verificar si han pasado 30 días
        if (organizador.fecha_eliminacion) {
            const diasTranscurridos = this.calcularDiasDesdeEliminacion(organizador.fecha_eliminacion);
            if (diasTranscurridos >= 30) {
                throw new Error('Han pasado más de 30 días. La cuenta no puede ser reactivada');
            }
        }
        // Reactivar cuenta
        organizador.estado = 'activo';
        organizador.fecha_eliminacion = undefined;
        organizador.fecha_actualizacion = new Date();
        await organizador.save();
        return organizador;
    }
    /**
     * Elimina permanentemente una cuenta (hard delete)
     * Solo elimina cuentas inactivas con más de 30 días
     */
    async eliminarPermanentemente(identificador) {
        const organizador = await Organizador_1.default.findOne({
            $or: [
                { _id: identificador },
                { clave_organizacion: identificador }
            ]
        });
        if (!organizador) {
            throw new Error('Organizador no encontrado');
        }
        // Verificar que esté inactivo
        if (organizador.estado !== 'inactivo') {
            throw new Error('Solo se pueden eliminar cuentas inactivas');
        }
        // Verificar que tenga fecha de eliminación
        if (!organizador.fecha_eliminacion) {
            throw new Error('La cuenta no tiene fecha de eliminación registrada');
        }
        // Verificar que hayan pasado 30 días
        const diasTranscurridos = this.calcularDiasDesdeEliminacion(organizador.fecha_eliminacion);
        if (diasTranscurridos < 30) {
            throw new Error(`Faltan ${30 - diasTranscurridos} días para poder eliminar permanentemente`);
        }
        // Eliminar permanentemente
        await Organizador_1.default.findByIdAndDelete(organizador._id);
        return {
            message: `Organizador ${organizador.clave_organizacion} eliminado permanentemente`
        };
    }
    /**
     * Tarea programada: Elimina automáticamente cuentas inactivas con más de 30 días
     * Este método debe ser ejecutado por un cron job
     */
    async eliminarCuentasVencidas() {
        const hace30Dias = new Date();
        hace30Dias.setDate(hace30Dias.getDate() - 30);
        // Buscar cuentas inactivas con fecha_eliminacion mayor a 30 días
        const cuentasAEliminar = await Organizador_1.default.find({
            estado: 'inactivo',
            fecha_eliminacion: { $lte: hace30Dias }
        });
        const clavesEliminadas = [];
        for (const cuenta of cuentasAEliminar) {
            clavesEliminadas.push(cuenta.clave_organizacion);
            await Organizador_1.default.findByIdAndDelete(cuenta._id);
        }
        return {
            eliminadas: clavesEliminadas.length,
            cuentas: clavesEliminadas
        };
    }
    /**
     * Obtiene cuentas próximas a eliminarse (entre 25 y 30 días)
     * Útil para enviar recordatorios
     */
    async obtenerCuentasProximasAEliminar() {
        const hace25Dias = new Date();
        hace25Dias.setDate(hace25Dias.getDate() - 25);
        const hace30Dias = new Date();
        hace30Dias.setDate(hace30Dias.getDate() - 30);
        return await Organizador_1.default.find({
            estado: 'inactivo',
            fecha_eliminacion: {
                $gte: hace30Dias,
                $lte: hace25Dias
            }
        });
    }
    /**
     * Calcula los días transcurridos desde la fecha de eliminación
     */
    calcularDiasDesdeEliminacion(fechaEliminacion) {
        const ahora = new Date();
        const diferencia = ahora.getTime() - fechaEliminacion.getTime();
        return Math.floor(diferencia / (1000 * 60 * 60 * 24));
    }
    /**
     * Obtiene información de estado de eliminación
     */
    async obtenerEstadoEliminacion(identificador) {
        const organizador = await Organizador_1.default.findOne({
            $or: [
                { _id: identificador },
                { clave_organizacion: identificador }
            ]
        });
        if (!organizador) {
            throw new Error('Organizador no encontrado');
        }
        if (organizador.estado !== 'inactivo' || !organizador.fecha_eliminacion) {
            return { estado: organizador.estado };
        }
        const diasTranscurridos = this.calcularDiasDesdeEliminacion(organizador.fecha_eliminacion);
        const diasRestantes = Math.max(0, 30 - diasTranscurridos);
        return {
            estado: organizador.estado,
            fecha_eliminacion: organizador.fecha_eliminacion,
            dias_transcurridos: diasTranscurridos,
            dias_restantes: diasRestantes
        };
    }
    /**
     * Obtiene un organizador sin la contraseña
     */
    obtenerOrganizadorSinContraseña(organizador) {
        const org = organizador.toObject();
        delete org.datos_personales.contraseña;
        return org;
    }
}
exports.default = new EliminarOrganizadorService();
