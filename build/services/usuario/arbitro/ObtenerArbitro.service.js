"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetArbitroService = void 0;
const Usuario_model_1 = __importDefault(require("../../../models/BD/Usuario.model"));
class GetArbitroService {
    static async obtenerPorClaveOrganizacionPaginado(clave, filtros = {}, opciones) {
        // 1. Construir query base
        const query = {
            'clave_organizacion': clave.toUpperCase(),
            tipo: 'arbitro'
        };
        // 2. Aplicar filtros (código existente)
        if (filtros.estado) {
            query.estado = filtros.estado;
        }
        if (filtros.disponible !== undefined) {
            query['datos_especificos.disponible'] = filtros.disponible;
        }
        if (filtros.valoracion_min !== undefined || filtros.valoracion_max !== undefined) {
            query['datos_especificos.estadisticas.valoracion_promedio'] = {};
            if (filtros.valoracion_min !== undefined) {
                query['datos_especificos.estadisticas.valoracion_promedio'].$gte = filtros.valoracion_min;
            }
            if (filtros.valoracion_max !== undefined) {
                query['datos_especificos.estadisticas.valoracion_promedio'].$lte = filtros.valoracion_max;
            }
        }
        if (filtros.experiencia_min !== undefined || filtros.experiencia_max !== undefined) {
            query['datos_especificos.estadisticas.años_experiencia'] = {};
            if (filtros.experiencia_min !== undefined) {
                query['datos_especificos.estadisticas.años_experiencia'].$gte = filtros.experiencia_min;
            }
            if (filtros.experiencia_max !== undefined) {
                query['datos_especificos.estadisticas.años_experiencia'].$lte = filtros.experiencia_max;
            }
        }
        if (filtros.search) {
            query.$or = [
                { 'datos_personales.nombre': { $regex: filtros.search, $options: 'i' } },
                { 'datos_personales.apellido_p': { $regex: filtros.search, $options: 'i' } },
                { 'datos_personales.apellido_m': { $regex: filtros.search, $options: 'i' } },
                { id_usuario: { $regex: filtros.search, $options: 'i' } }
            ];
        }
        // 3. Calcular skip para paginación
        const skip = (opciones.pagina - 1) * opciones.limite;
        // ---------------------------------------------------------
        // 4. Configurar ordenamiento (MODIFICADO)
        // ---------------------------------------------------------
        const sort = {};
        const direccionOrden = opciones.orden === 'desc' ? -1 : 1;
        if (opciones.ordenarPor === 'nombre') {
            // Ordenamiento compuesto: Nombre -> Apellido P -> Apellido M
            sort['datos_personales.nombre'] = direccionOrden;
            sort['datos_personales.apellido_p'] = direccionOrden;
            sort['datos_personales.apellido_m'] = direccionOrden;
        }
        else if (opciones.ordenarPor) {
            // Mapeo para otros campos
            const fieldMap = {
                'experiencia': 'datos_especificos.estadisticas.años_experiencia',
                'valoracion': 'datos_especificos.estadisticas.valoracion_promedio',
                'partidos': 'datos_especificos.estadisticas.partidos_arbitrados',
                'fecha_creacion': 'fecha_creacion'
            };
            const mongoField = fieldMap[opciones.ordenarPor] || opciones.ordenarPor;
            sort[mongoField] = direccionOrden;
        }
        else {
            // Orden por defecto si no se especifica nada (opcional, ej: fecha de creación)
            sort['fecha_creacion'] = -1;
        }
        // ---------------------------------------------------------
        // 5. Ejecutar consulta con paginación
        const [arbitros, total] = await Promise.all([
            Usuario_model_1.default.find(query)
                .select('-datos_personales.contraseña')
                .sort(sort)
                .skip(skip)
                .limit(opciones.limite)
                .lean(),
            Usuario_model_1.default.countDocuments(query)
        ]);
        const totalPaginas = Math.ceil(total / opciones.limite);
        return {
            arbitros,
            paginacion: {
                pagina_actual: opciones.pagina,
                total_paginas: totalPaginas,
                total_arbitros: total,
                limite: opciones.limite,
                tiene_siguiente: opciones.pagina < totalPaginas,
                tiene_anterior: opciones.pagina > 1
            }
        };
    }
    static async obtenerPorId(id) {
        const arbitro = await Usuario_model_1.default.findOne({
            id_usuario: id,
            tipo: 'arbitro'
        })
            .select('-datos_personales.contraseña')
            .lean();
        if (!arbitro) {
            throw new Error('Árbitro no encontrado');
        }
        return arbitro;
    }
    // Nuevo método para obtener solo datos esenciales para lista
    static async obtenerMinimalPorClaveOrganizacion(clave) {
        const arbitros = await Usuario_model_1.default.find({
            'clave_organizacion': clave.toUpperCase(),
            tipo: 'arbitro'
        })
            .select('id_usuario datos_personales.nombre datos_personales.apellido_p datos_personales.foto estado datos_especificos.disponible datos_especificos.estadisticas')
            .lean();
        return arbitros;
    }
    static async obtenerPorCorreo(correo) {
        const arbitro = await Usuario_model_1.default.findOne({
            'datos_personales.correo': correo.toLowerCase(),
            tipo: 'arbitro'
        })
            .select('-datos_personales.contraseña')
            .lean();
        if (!arbitro) {
            throw new Error('Organizador no encontrado con ese correo');
        }
        return arbitro;
    }
    static async obtenerPorCURP(curp) {
        const arbitro = await Usuario_model_1.default.findOne({
            'datos_personales.curp': curp.toUpperCase(),
            tipo: 'arbitro'
        })
            .select('-datos_personales.contraseña')
            .lean();
        if (!arbitro) {
            throw new Error('Organizador no encontrado con ese CURP');
        }
        return arbitro;
    }
    static async obtenerTodosLosArbitros() {
        return await Usuario_model_1.default.find({ tipo: 'arbitro' })
            .select('-datos_personales.contraseña')
            .lean();
    }
}
exports.GetArbitroService = GetArbitroService;
