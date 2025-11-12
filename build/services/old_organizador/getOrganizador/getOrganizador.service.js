"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// services/getOrganizador/getOrganizador.service.ts
const Organizador_1 = __importDefault(require("../../../models/BD/old_bd/Organizador"));
class GetOrganizadorService {
    async obtenerTodos(pagina = 1, limite = 10, estado, busqueda) {
        const filtros = {};
        if (estado) {
            filtros.estado = estado;
        }
        if (busqueda) {
            filtros.$or = [
                { 'datos_personales.nombre': { $regex: busqueda, $options: 'i' } },
                { 'datos_personales.apellido_p': { $regex: busqueda, $options: 'i' } },
                { 'datos_personales.apellido_m': { $regex: busqueda, $options: 'i' } },
                { 'datos_personales.correo': { $regex: busqueda, $options: 'i' } },
                { 'datos_organizacion.nombre_organizacion': { $regex: busqueda, $options: 'i' } },
                { clave_organizacion: { $regex: busqueda, $options: 'i' } }
            ];
        }
        const skip = (pagina - 1) * limite;
        const [organizadores, total] = await Promise.all([
            Organizador_1.default.find(filtros)
                .select('-datos_personales.contraseña')
                .sort({ fecha_actualizacion: -1 })
                .skip(skip)
                .limit(limite)
                .lean(),
            Organizador_1.default.countDocuments(filtros)
        ]);
        const totalPaginas = Math.max(1, Math.ceil(total / limite));
        return {
            organizadores,
            total,
            pagina,
            totalPaginas
        };
    }
    async obtenerPorId(id) {
        const organizador = await Organizador_1.default.findById(id)
            .select('-datos_personales.contraseña')
            .lean();
        if (!organizador) {
            throw new Error('Organizador no encontrado');
        }
        return organizador;
    }
    async obtenerPorClaveOrganizacion(clave) {
        const organizador = await Organizador_1.default.findOne({
            clave_organizacion: clave.toUpperCase()
        })
            .select('-datos_personales.contraseña')
            .lean();
        if (!organizador) {
            throw new Error('Organizador no encontrado con esa clave de organización');
        }
        return organizador;
    }
    async obtenerPorNombreOrganizacionExacto(nombreOrganizacion) {
        const organizador = await Organizador_1.default.findOne({
            'datos_organizacion.nombre_organizacion': nombreOrganizacion
        })
            .select('-datos_personales.contraseña')
            .lean();
        if (!organizador) {
            throw new Error('Organización no encontrada con ese nombre');
        }
        return organizador;
    }
    async obtenerEstadisticas() {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        const inicioSemana = new Date(hoy);
        inicioSemana.setDate(hoy.getDate() - 7);
        const inicioMes = new Date(hoy);
        inicioMes.setMonth(hoy.getMonth() - 1);
        const [total, activos, inactivos, suspendidos, registrosHoy, registrosSemana, registrosMes] = await Promise.all([
            Organizador_1.default.countDocuments(),
            Organizador_1.default.countDocuments({ estado: 'activo' }),
            Organizador_1.default.countDocuments({ estado: 'inactivo' }),
            Organizador_1.default.countDocuments({ estado: 'suspendido' }),
            Organizador_1.default.countDocuments({
                'datos_organizacion.fecha_creacion_cuenta': { $gte: hoy }
            }),
            Organizador_1.default.countDocuments({
                'datos_organizacion.fecha_creacion_cuenta': { $gte: inicioSemana }
            }),
            Organizador_1.default.countDocuments({
                'datos_organizacion.fecha_creacion_cuenta': { $gte: inicioMes }
            })
        ]);
        return {
            total,
            activos,
            inactivos,
            suspendidos,
            registrosHoy,
            registrosSemana,
            registrosMes
        };
    }
    async obtenerPorCorreo(correo) {
        const organizador = await Organizador_1.default.findOne({
            'datos_personales.correo': correo.toLowerCase()
        })
            .select('-datos_personales.contraseña')
            .lean();
        if (!organizador) {
            throw new Error('Organizador no encontrado con ese correo');
        }
        return organizador;
    }
    async obtenerPorCURP(curp) {
        const organizador = await Organizador_1.default.findOne({
            'datos_personales.curp': curp.toUpperCase()
        })
            .select('-datos_personales.contraseña')
            .lean();
        if (!organizador) {
            throw new Error('Organizador no encontrado con ese CURP');
        }
        return organizador;
    }
}
exports.default = new GetOrganizadorService();
