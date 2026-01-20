"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetEntrenadorService = void 0;
const Usuario_model_1 = __importDefault(require("../../../models/BD/Usuario.model"));
class GetEntrenadorService {
    static async obtenerEntrenadoresPorClave(clave, filtros = {}, // Filtros más simples
    opciones) {
        // 1. QUERY BASE
        // Solo filtramos por organización y el tipo correcto
        const query = {
            'clave_organizacion': clave.toUpperCase(),
            tipo: 'entrenador'
        };
        // 2. APLICAR FILTROS (Solo los generales)
        // Filtro de estado (Activo/Inactivo) si aplica
        if (filtros.estado) {
            query.estado = filtros.estado;
        }
        // Búsqueda por texto (Nombre, Apellidos, ID)
        // Esto es muy útil aunque no tenga datos específicos
        if (filtros.search) {
            query.$or = [
                { 'datos_personales.nombre': { $regex: filtros.search, $options: 'i' } },
                { 'datos_personales.apellido_p': { $regex: filtros.search, $options: 'i' } },
                { 'datos_personales.apellido_m': { $regex: filtros.search, $options: 'i' } },
                // Si tienes email en la base, es útil buscar por ahí también
                { 'correo': { $regex: filtros.search, $options: 'i' } }
            ];
        }
        // 3. PAGINACIÓN
        const skip = (opciones.pagina - 1) * opciones.limite;
        // 4. ORDENAMIENTO (Simplificado)
        const sort = {};
        const direccionOrden = opciones.orden === 'desc' ? -1 : 1;
        if (opciones.ordenarPor === 'nombre') {
            sort['datos_personales.nombre'] = direccionOrden;
            sort['datos_personales.apellido_p'] = direccionOrden;
        }
        else {
            // Mapeo simple: al no tener estadísticas, solo ordenamos por metadatos
            const fieldMap = {
                'fecha_creacion': 'createdAt',
                'correo': 'correo'
            };
            const mongoField = fieldMap[opciones.ordenarPor || ''] || 'createdAt';
            sort[mongoField] = direccionOrden;
        }
        // 5. EJECUCIÓN
        const [entrenadores, total] = await Promise.all([
            Usuario_model_1.default.find(query)
                .select('-datos_personales.contraseña') // Seguridad
                .sort(sort)
                .skip(skip)
                .limit(opciones.limite)
                .lean(),
            Usuario_model_1.default.countDocuments(query)
        ]);
        const totalPaginas = Math.ceil(total / opciones.limite);
        return {
            data: entrenadores,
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
    static async obtenerPorId(id) {
        const entrenador = await Usuario_model_1.default.findOne({ id_usuario: id, tipo: 'entrenador' })
            .select('-datos_personales.contraseña').lean();
        if (!entrenador) {
            throw new Error('Árbitro no encontrado');
        }
        return entrenador;
    }
    static async obtenerPorClaveOrganizacion(clave) {
        const entrenador = await Usuario_model_1.default.find({
            'clave_organizacion': clave.toUpperCase(),
            tipo: 'entrenador'
        })
            .select('-datos_personales.contraseña')
            .lean();
        if (!entrenador) {
            throw new Error('Árbitro no encontrado para esa organización');
        }
        return entrenador;
    }
    static async obtenerPorCorreo(correo) {
        const entrenador = await Usuario_model_1.default.findOne({
            'datos_personales.correo': correo.toLowerCase(),
            tipo: 'entrenador'
        })
            .select('-datos_personales.contraseña')
            .lean();
        if (!entrenador) {
            throw new Error('Organizador no encontrado con ese correo');
        }
        return entrenador;
    }
    static async obtenerPorCURP(curp) {
        const entrenador = await Usuario_model_1.default.findOne({
            'datos_personales.curp': curp.toUpperCase(),
            tipo: 'entrenador'
        })
            .select('-datos_personales.contraseña')
            .lean();
        if (!entrenador) {
            throw new Error('Organizador no encontrado con ese CURP');
        }
        return entrenador;
    }
    static async obtenerTodosLosEntrenadores() {
        return await Usuario_model_1.default.find({ tipo: 'entrenador' })
            .select('-datos_personales.contraseña')
            .lean();
    }
}
exports.GetEntrenadorService = GetEntrenadorService;
