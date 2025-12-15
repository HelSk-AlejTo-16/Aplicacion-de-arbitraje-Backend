"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetUsuarioService = void 0;
const Usuario_model_1 = __importDefault(require("../../../models/BD/Usuario.model"));
const query_builder_1 = require("../../../patterns/query_builder");
const filters_1 = require("../../../patterns/query_builder/filters");
class GetUsuarioService {
    static async obtenerPaginado(claveOrganizacion, tipoUsuario, filtros, opciones) {
        let queryBuilder = new query_builder_1.BaseUserQuery(claveOrganizacion, tipoUsuario);
        queryBuilder = new stadoFilter(queryBuilder, filtros.estado);
        queryBuilder = new filters_1.SearchFilter(queryBuilder, filtros.search);
        if (tipoUsuario === 'arbitro') {
            queryBuilder = new filters_1.BooleanPathFilter(queryBuilder, 'datos_especificos.disponible', filtros.disponible);
            queryBuilder = new filters_1.NumericRangeFilter(queryBuilder, 'datos_especificos.estadisticas.valoracion_promedio', filtros.min_val1, filtros.max_val1);
            queryBuilder = new filters_1.NumericRangeFilter(queryBuilder, 'datos_especificos.estadisticas.años_experiencia', filtros.min_val2, filtros.max_val2);
        }
        // Aquí puedes agregar bloques else if para 'participante' u 'organizador'
        // reutilizando los mismos decoradores con diferentes paths.
        const finalQuery = queryBuilder.build();
        const skip = (opciones.pagina - 1) * opciones.limite;
        const sort = {};
        const dir = opciones.orden === 'desc' ? -1 : 1;
        if (opciones.ordenarPor === 'nombre') {
            sort['datos_personales.nombre'] = dir;
            sort['datos_personales.apellido_p'] = dir;
            sort['datos_personales.apellido_m'] = dir;
        }
        else if (opciones.ordenarPor) {
            const fieldMap = {
                'experiencia': 'datos_especificos.estadisticas.años_experiencia',
                'valoracion': 'datos_especificos.estadisticas.valoracion_promedio',
                'partidos': 'datos_especificos.estadisticas.partidos_arbitrados',
                'fecha_creacion': 'fecha_creacion'
            };
            sort[fieldMap[opciones.ordenarPor] || opciones.ordenarPor] = dir;
        }
        else {
            sort['fecha_creacion'] = -1;
        }
        const [data, total] = await Promise.all([
            Usuario_model_1.default.find(finalQuery)
                .select('-datos_personales.contraseña')
                .sort(sort)
                .skip(skip)
                .limit(opciones.limite)
                .lean(),
            Usuario_model_1.default.countDocuments(finalQuery)
        ]);
        const totalPaginas = Math.ceil(total / opciones.limite);
        return {
            data,
            paginacion: {
                pagina_actual: opciones.pagina,
                total_paginas: totalPaginas,
                total_registros: total,
                limite: opciones.limite,
                tiene_siguiente: opciones.pagina < totalPaginas,
                tiene_anterior: opciones.pagina > 1
            }
        };
    }
}
exports.GetUsuarioService = GetUsuarioService;
