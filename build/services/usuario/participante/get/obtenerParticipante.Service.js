"use strict";
// services/usuario/participante/get/getParticipante.service.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetParticipanteService = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const Usuario_model_1 = __importDefault(require("../../../../models/BD/Usuario.model"));
class GetParticipanteService {
    static async obtenerPorClaveOrganizacionPaginado(clave, filtros = {}, opciones) {
        // 1. QUERY BASE
        const query = {
            'clave_organizacion': clave.toUpperCase(),
            tipo: 'participante'
        };
        // 2. APLICAR FILTROS
        // Filtro de Estado
        if (filtros.estado) {
            query.estado = filtros.estado;
        }
        // Filtro de Categoría
        // Filtro de Categoría
        if (filtros.categoria) {
            // Verificamos que sea un ObjectId válido para evitar que la app crashee
            if (mongoose_1.default.Types.ObjectId.isValid(filtros.categoria)) {
                query['datos_especificos.categoria.id_categoria'] = new mongoose_1.default.Types.ObjectId(filtros.categoria);
            }
            else {
                // Si no es válido, asignamos un valor que no va a coincidir con nada 
                // o puedes optar por lanzar un error. 
                query['datos_especificos.categoria.id_categoria'] = filtros.categoria;
            }
        }
        // 🆕 FILTRO: SIN EQUIPO
        if (filtros.sin_equipo === true) {
            query.$or = [
                { 'datos_especificos.equipo_actual': null },
                { 'datos_especificos.equipo_actual': { $exists: false } },
                { 'datos_especificos.equipo_actual.id_equipo': null },
                { 'datos_especificos.equipo_actual.estado': 'inactivo' }
            ];
        }
        // 🆕 FILTRO: CON EQUIPO ESPECÍFICO
        if (filtros.equipo) {
            query['datos_especificos.equipo_actual.id_equipo'] = filtros.equipo;
            query['datos_especificos.equipo_actual.estado'] = 'activo';
        }
        // 🆕 FILTRO: GÉNERO/SEXO
        if (filtros.genero) {
            query['datos_personales.sexo'] = filtros.genero;
        }
        // Filtro de Búsqueda (Texto)
        if (filtros.search) {
            // Si ya existe $or por sin_equipo, combinamos
            const searchConditions = [
                { 'datos_personales.nombre': { $regex: filtros.search, $options: 'i' } },
                { 'datos_personales.apellido_p': { $regex: filtros.search, $options: 'i' } },
                { 'datos_personales.apellido_m': { $regex: filtros.search, $options: 'i' } },
                { 'datos_personales.curp': { $regex: filtros.search, $options: 'i' } }
            ];
            // Si ya existe $or (por sin_equipo), convertimos a $and
            if (query.$or) {
                query.$and = [
                    { $or: query.$or },
                    { $or: searchConditions }
                ];
                delete query.$or;
            }
            else {
                query.$or = searchConditions;
            }
        }
        // 🆕 FILTRO POR EDAD (requiere agregación)
        if (filtros.edad_minima || filtros.edad_maxima) {
            return this.obtenerConFiltroEdad(query, filtros, opciones);
        }
        // 3. PAGINACIÓN Y ORDENAMIENTO
        const skip = (opciones.pagina - 1) * opciones.limite;
        const sort = {};
        const direccionOrden = opciones.orden === 'desc' ? -1 : 1;
        if (opciones.ordenarPor === 'nombre') {
            sort['datos_personales.nombre'] = direccionOrden;
            sort['datos_personales.apellido_p'] = direccionOrden;
            sort['datos_personales.apellido_m'] = direccionOrden;
        }
        else {
            const fieldMap = {
                'fecha_creacion': 'createdAt',
                'edad': 'datos_personales.fecha_nacimiento',
                'categoria': 'datos_especificos.categoria.id_categoria'
            };
            const campo = opciones.ordenarPor || '';
            const mongoField = fieldMap[campo] || 'createdAt';
            sort[mongoField] = direccionOrden;
        }
        // 4. EJECUCIÓN
        const [participantes, total] = await Promise.all([
            Usuario_model_1.default.find(query)
                .select('-datos_personales.contraseña')
                .populate('datos_especificos.categoria.id_categoria', 'nombre_categoria codigo_categoria')
                .sort(sort)
                .skip(skip)
                .limit(opciones.limite)
                .lean(),
            Usuario_model_1.default.countDocuments(query)
        ]);
        const totalPaginas = Math.ceil(total / opciones.limite);
        return {
            data: participantes,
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
    // 🆕 MÉTODO PRIVADO: Obtener con filtro de edad (usa agregación)
    static async obtenerConFiltroEdad(query, filtros, opciones) {
        const hoy = new Date();
        const skip = (opciones.pagina - 1) * opciones.limite;
        const pipeline = [
            { $match: query }
        ];
        // Agregar campo calculado de edad
        pipeline.push({
            $addFields: {
                edad: {
                    $floor: {
                        $divide: [
                            { $subtract: [hoy, '$datos_personales.fecha_nacimiento'] },
                            1000 * 60 * 60 * 24 * 365.25
                        ]
                    }
                }
            }
        });
        // Filtrar por edad
        const matchEdad = {};
        if (filtros.edad_minima !== undefined) {
            matchEdad.edad = { $gte: filtros.edad_minima };
        }
        if (filtros.edad_maxima !== undefined) {
            if (matchEdad.edad) {
                matchEdad.edad.$lte = filtros.edad_maxima;
            }
            else {
                matchEdad.edad = { $lte: filtros.edad_maxima };
            }
        }
        if (Object.keys(matchEdad).length > 0) {
            pipeline.push({ $match: matchEdad });
        }
        // Ordenamiento
        const sort = {};
        const direccionOrden = opciones.orden === 'desc' ? -1 : 1;
        if (opciones.ordenarPor === 'nombre') {
            sort['datos_personales.nombre'] = direccionOrden;
        }
        else if (opciones.ordenarPor === 'edad') {
            sort.edad = direccionOrden;
        }
        else {
            sort.createdAt = direccionOrden;
        }
        // Facet para obtener total y datos paginados
        pipeline.push({
            $facet: {
                metadata: [{ $count: 'total' }],
                data: [
                    { $sort: sort },
                    { $skip: skip },
                    { $limit: opciones.limite },
                    { $project: { 'datos_personales.contraseña': 0 } }
                ]
            }
        });
        const resultado = await Usuario_model_1.default.aggregate(pipeline);
        const total = resultado[0].metadata[0]?.total || 0;
        const participantes = resultado[0].data || [];
        const totalPaginas = Math.ceil(total / opciones.limite);
        return {
            data: participantes,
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
    // 🆕 MÉTODO: Resumen de participantes sin equipo por categoría
    static async obtenerResumenSinEquipoPorCategoria(clave_organizacion) {
        const resultado = await Usuario_model_1.default.aggregate([
            {
                $match: {
                    tipo: 'participante',
                    estado: 'activo',
                    clave_organizacion: clave_organizacion.toUpperCase(),
                    $or: [
                        { 'datos_especificos.equipo_actual': null },
                        { 'datos_especificos.equipo_actual': { $exists: false } },
                        { 'datos_especificos.equipo_actual.id_equipo': null },
                        { 'datos_especificos.equipo_actual.estado': 'inactivo' }
                    ]
                }
            },
            {
                $group: {
                    _id: {
                        categoria: '$datos_especificos.categoria.nombre_categoria',
                        sexo: '$datos_personales.sexo'
                    },
                    total: { $sum: 1 },
                    participantes: {
                        $push: {
                            id: '$id_usuario',
                            nombre: {
                                $concat: [
                                    '$datos_personales.nombre',
                                    ' ',
                                    '$datos_personales.apellido_p',
                                    ' ',
                                    '$datos_personales.apellido_m'
                                ]
                            }
                        }
                    }
                }
            },
            {
                $sort: { '_id.categoria': 1, '_id.sexo': 1 }
            },
            {
                $project: {
                    _id: 0,
                    categoria: '$_id.categoria',
                    sexo: '$_id.sexo',
                    total: 1,
                    participantes: 1
                }
            }
        ]);
        return resultado;
    }
    // MÉTODOS EXISTENTES (sin cambios)
    static async obtenerPorId(id) {
        const objectId = mongoose_1.default.Types.ObjectId.isValid(id)
            ? new mongoose_1.default.Types.ObjectId(id)
            : null;
        const query = {
            tipo: 'participante',
            $or: [
                { id_usuario: id }
            ]
        };
        // Solo agregar búsqueda por _id si es un ObjectId válido
        if (objectId) {
            query.$or.push({ _id: objectId });
        }
        const participante = await Usuario_model_1.default.findOne(query)
            .select('-datos_personales.contraseña')
            .lean();
        if (!participante) {
            throw new Error('participante no encontrado');
        }
        return participante;
    }
    static async obtenerMinimalPorClaveOrganizacion(clave) {
        const participante = await Usuario_model_1.default.find({
            'clave_organizacion': clave.toUpperCase(),
            tipo: 'participante'
        })
            .select([
            'id_usuario',
            'datos_personales.nombre',
            'datos_personales.apellido_p',
            'datos_personales.foto',
            'estado',
            'datos_especificos.categoria',
            'datos_especificos.estadisticas_generales'
        ].join(' '))
            .populate('datos_especificos.categoria.id_categoria', 'nombre_categoria')
            .lean();
        return participante;
    }
    static async obtenerPorCorreo(correo) {
        const participante = await Usuario_model_1.default.findOne({
            'datos_personales.correo': correo.toLowerCase(),
            tipo: 'participante'
        })
            .select('-datos_personales.contraseña')
            .populate('datos_especificos.categoria.id_categoria', 'nombre_categoria')
            .lean();
        if (!participante) {
            throw new Error('Participante no encontrado con ese correo');
        }
        return participante;
    }
    static async obtenerPorCURP(curp) {
        const participante = await Usuario_model_1.default.findOne({
            'datos_personales.curp': curp.toUpperCase(),
            tipo: 'participante'
        })
            .select('-datos_personales.contraseña')
            .populate('datos_especificos.categoria.id_categoria', 'nombre_categoria')
            .lean();
        if (!participante) {
            throw new Error('Participante no encontrado con ese CURP');
        }
        return participante;
    }
    static async obtenerTodosLosParticipantes() {
        return await Usuario_model_1.default.find({ tipo: 'participante' })
            .select('-datos_personales.contraseña')
            .lean();
    }
}
exports.GetParticipanteService = GetParticipanteService;
