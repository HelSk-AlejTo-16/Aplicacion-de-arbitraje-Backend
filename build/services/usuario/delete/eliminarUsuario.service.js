"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Usuario_model_1 = __importDefault(require("../../../models/BD/Usuario.model"));
const mongoose_1 = require("mongoose");
class EliminarUsuarioService {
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
                { 'datos_personales.correo': identificador },
                { id_usuario: identificador },
                { clave_organizacion: identificador }
            ]
        };
        if (esObjectIdValido) {
            query.$or.push({ _id: identificador });
        }
        // 3. Ejecutar la consulta robusta
        const usuario = await Usuario_model_1.default.findOne(query);
        if (!usuario) {
            throw new Error('Usuario no encontrado');
        }
        // Verificar si ya está inactivo
        if (usuario.estado === 'inactivo' && usuario.fecha_eliminacion) {
            throw new Error('La cuenta ya está desactivada');
        }
        console.log('====================================');
        console.log('SERVICIO: Desactivando cuenta para:', usuario.datos_personales.correo);
        console.log('SERVICIO: Tipo de usuario:', usuario.tipo);
        console.log('====================================');
        // Desactivar cuenta
        usuario.estado = 'inactivo';
        usuario.fecha_eliminacion = new Date();
        usuario.fecha_actualizacion = new Date();
        await usuario.save();
        return usuario;
    }
    /**
     * Reactiva una cuenta desactivada
     * Solo funciona si no han pasado 30 días
     */
    async reactivarCuenta(identificador) {
        const usuario = await Usuario_model_1.default.findOne({
            $or: [
                { _id: identificador },
                { 'datos_personales.correo': identificador },
                { id_usuario: identificador },
                { clave_organizacion: identificador }
            ]
        });
        if (!usuario) {
            throw new Error('Usuario no encontrado');
        }
        // Verificar si está activo
        if (usuario.estado === 'activo') {
            throw new Error('La cuenta ya está activa');
        }
        // Verificar si han pasado 30 días
        if (usuario.fecha_eliminacion) {
            const diasTranscurridos = this.calcularDiasDesdeEliminacion(usuario.fecha_eliminacion);
            if (diasTranscurridos >= 30) {
                throw new Error('Han pasado más de 30 días. La cuenta no puede ser reactivada');
            }
        }
        // Reactivar cuenta
        usuario.estado = 'activo';
        usuario.fecha_eliminacion = undefined;
        usuario.fecha_actualizacion = new Date();
        await usuario.save();
        return usuario;
    }
    /**
     * Elimina permanentemente una cuenta (hard delete)
     * Solo elimina cuentas inactivas con más de 30 días
     */
    async eliminarPermanentemente(identificador) {
        const usuario = await Usuario_model_1.default.findOne({
            $or: [
                { _id: identificador },
                { 'datos_personales.correo': identificador },
                { id_usuario: identificador },
                { clave_organizacion: identificador }
            ]
        });
        if (!usuario) {
            throw new Error('Usuario no encontrado');
        }
        // Verificar que esté inactivo
        if (usuario.estado !== 'inactivo') {
            throw new Error('Solo se pueden eliminar cuentas inactivas');
        }
        // Verificar que tenga fecha de eliminación
        if (!usuario.fecha_eliminacion) {
            throw new Error('La cuenta no tiene fecha de eliminación registrada');
        }
        // Verificar que hayan pasado 30 días
        const diasTranscurridos = this.calcularDiasDesdeEliminacion(usuario.fecha_eliminacion);
        if (diasTranscurridos < 30) {
            throw new Error(`Faltan ${30 - diasTranscurridos} días para poder eliminar permanentemente`);
        }
        // Guardar información antes de eliminar
        const tipoUsuario = usuario.tipo;
        const email = usuario.datos_personales.correo || 'Sin email';
        // Eliminar permanentemente
        await Usuario_model_1.default.findByIdAndDelete(usuario._id);
        return {
            message: `Usuario ${usuario.id_usuario} eliminado permanentemente`,
            tipo_usuario: tipoUsuario,
            email: email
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
        const cuentasAEliminar = await Usuario_model_1.default.find({
            estado: 'inactivo',
            fecha_eliminacion: { $lte: hace30Dias }
        });
        const cuentasEliminadas = [];
        for (const cuenta of cuentasAEliminar) {
            cuentasEliminadas.push({
                id_usuario: cuenta.id_usuario,
                tipo_usuario: cuenta.tipo,
                email: cuenta.datos_personales.correo
            });
            await Usuario_model_1.default.findByIdAndDelete(cuenta._id);
        }
        console.log(`CRON JOB: Eliminadas ${cuentasEliminadas.length} cuentas vencidas`);
        return {
            eliminadas: cuentasEliminadas.length,
            cuentas: cuentasEliminadas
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
        return await Usuario_model_1.default.find({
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
        const hace30Dias = new Date();
        hace30Dias.setDate(hace30Dias.getDate() - 30);
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        const manana = new Date(hoy);
        manana.setDate(manana.getDate() + 1);
        // Total de cuentas inactivas
        const totalInactivos = await Usuario_model_1.default.countDocuments({
            estado: 'inactivo'
        });
        // Cuentas por tipo de usuario
        const porTipoUsuario = await Usuario_model_1.default.aggregate([
            {
                $match: {
                    estado: 'inactivo'
                }
            },
            {
                $group: {
                    _id: '$tipo',
                    count: { $sum: 1 }
                }
            }
        ]);
        // Próximos a eliminar (últimos 5 días)
        const proximosAEliminar = await Usuario_model_1.default.countDocuments({
            estado: 'inactivo',
            fecha_eliminacion: {
                $gte: new Date(hoy.getTime() - (5 * 24 * 60 * 60 * 1000)),
                $lte: hoy
            }
        });
        // Eliminados hoy (para reportes)
        const eliminadosHoy = await Usuario_model_1.default.countDocuments({
            estado: 'inactivo',
            fecha_eliminacion: {
                $gte: hoy,
                $lt: manana
            }
        });
        // Convertir el array de agregación a objeto con valores por defecto
        const tipoUsuarioStats = {
            organizador: 0,
            participante: 0,
            entrenador: 0,
            arbitro: 0
        };
        porTipoUsuario.forEach(item => {
            tipoUsuarioStats[item._id] = item.count;
        });
        return {
            total_inactivos: totalInactivos,
            por_tipo_usuario: tipoUsuarioStats,
            proximos_a_eliminar: proximosAEliminar,
            eliminados_hoy: eliminadosHoy
        };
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
        const usuario = await Usuario_model_1.default.findOne({
            $or: [
                { _id: identificador },
                { 'datos_personales.correo': identificador },
                { id_usuario: identificador },
                { clave_organizacion: identificador }
            ]
        });
        if (!usuario) {
            throw new Error('Usuario no encontrado');
        }
        const respuestaBase = {
            estado: usuario.estado,
            tipo_usuario: usuario.tipo,
            id_usuario: usuario.id_usuario,
            email: usuario.datos_personales.correo
        };
        if (usuario.estado !== 'inactivo' || !usuario.fecha_eliminacion) {
            return respuestaBase;
        }
        const diasTranscurridos = this.calcularDiasDesdeEliminacion(usuario.fecha_eliminacion);
        const diasRestantes = Math.max(0, 30 - diasTranscurridos);
        return {
            ...respuestaBase,
            fecha_eliminacion: usuario.fecha_eliminacion,
            dias_transcurridos: diasTranscurridos,
            dias_restantes: diasRestantes
        };
    }
    /**
     * Obtiene un usuario sin la contraseña
     */
    obtenerUsuarioSinContraseña(usuario) {
        const user = usuario.toObject();
        delete user.datos_personales.contraseña;
        return user;
    }
}
exports.default = new EliminarUsuarioService();
