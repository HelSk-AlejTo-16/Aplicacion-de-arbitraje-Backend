"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Usuario_model_1 = __importDefault(require("../../../models/BD/Usuario.model"));
const mongoose_1 = require("mongoose");
const UsuarioFactory_factory_1 = require("../../../factories/user_factory/UsuarioFactory.factory");
class GetUsuarioService {
    /**
     * Convierte un documento de MongoDB a la clase específica del usuario
     */
    crearInstanciaUsuario(usuarioDoc) {
        const datos = usuarioDoc.toObject();
        return UsuarioFactory_factory_1.UsuarioFactory.crearUsuario(usuarioDoc.tipo, usuarioDoc);
    }
    /**
     * Obtiene usuarios con instancias de sus clases específicas
     * @param tipo - Tipo de usuario a buscar: 'organizador', 'participante', 'entrenador', 'arbitro'
     * @param pagina - Número de página
     * @param limite - Cantidad de resultados por página
     * @param estado - Estado del usuario: 'activo', 'inactivo', 'suspendido'
     * @param busqueda - Término de búsqueda
     */
    async obtenerTodos(tipo, pagina = 1, limite = 10, estado, busqueda) {
        const filtros = {
            tipo // Ahora el tipo es obligatorio
        };
        if (estado) {
            filtros.estado = estado;
        }
        if (busqueda) {
            filtros.$or = [
                { 'datos_personales.nombre': { $regex: busqueda, $options: 'i' } },
                { 'datos_personales.apellido_p': { $regex: busqueda, $options: 'i' } },
                { 'datos_personales.apellido_m': { $regex: busqueda, $options: 'i' } },
                { 'datos_personales.correo': { $regex: busqueda, $options: 'i' } },
                { clave_organizacion: { $regex: busqueda, $options: 'i' } },
                { id_usuario: { $regex: busqueda, $options: 'i' } }
            ];
        }
        const skip = (pagina - 1) * limite;
        const [usuariosDocs, total] = await Promise.all([
            Usuario_model_1.default.find(filtros)
                .select('-datos_personales.contraseña')
                .sort({ fecha_actualizacion: -1 })
                .skip(skip)
                .limit(limite),
            Usuario_model_1.default.countDocuments(filtros)
        ]);
        // Convertir a instancias específicas
        const usuarios = usuariosDocs.map(doc => this.crearInstanciaUsuario(doc));
        const totalPaginas = Math.max(1, Math.ceil(total / limite));
        return {
            usuarios,
            total,
            pagina,
            totalPaginas
        };
    }
    /**
     * Obtiene un usuario por ID con su clase específica
     */
    async obtenerPorId(id) {
        const usuarioDoc = await Usuario_model_1.default.findOne({ id_usuario: id })
            .select('-datos_personales.contraseña');
        if (!usuarioDoc) {
            throw new Error('Usuario no encontrado');
        }
        return this.crearInstanciaUsuario(usuarioDoc);
    }
    /**
     * Obtiene usuario por clave con métodos específicos
     * @param clave - Clave de organización del usuario
     * @param tipo - Tipo de usuario a buscar
     */
    async obtenerPorClaveOrganizacion(clave, tipo) {
        const usuarioDoc = await Usuario_model_1.default.findOne({
            clave_organizacion: clave,
            tipo // Ahora filtra por tipo también
        }).select('-datos_personales.contraseña');
        if (!usuarioDoc) {
            throw new Error(`Usuario de tipo '${tipo}' no encontrado con esa clave de organización`);
        }
        return this.crearInstanciaUsuario(usuarioDoc);
    }
    /**
 * Obtiene TODOS los usuarios de un tipo específico que pertenecen a una clave_organizacion
 * @param clave - Clave de organización
 * @param tipo - Tipo de usuario (arbitro, organizador, etc.)
 */
    async obtenerTodosPorClaveYTipo(clave, tipo) {
        const usuariosDocs = await Usuario_model_1.default.find({
            clave_organizacion: clave,
            tipo: tipo
        })
            .select('-datos_personales.contraseña')
            .sort({ fecha_creacion: -1 });
        if (!usuariosDocs || usuariosDocs.length === 0) {
            throw new Error(`No se encontraron usuarios de tipo '${tipo}' con la clave: ${clave}`);
        }
        // Convertir a instancias específicas
        const usuarios = usuariosDocs.map(doc => this.crearInstanciaUsuario(doc));
        return usuarios;
    }
    /**
     * Obtiene usuario con métodos específicos según tipo
     */
    async obtenerPorIdOClave(identificador) {
        const esObjectIdValido = mongoose_1.Types.ObjectId.isValid(identificador);
        const query = {
            $or: [
                { clave_organizacion: identificador },
                { id_usuario: identificador },
                { 'datos_personales.correo': identificador }
            ]
        };
        if (esObjectIdValido) {
            query.$or.push({ _id: identificador });
        }
        const usuarioDoc = await Usuario_model_1.default.findOne(query)
            .select('-datos_personales.contraseña');
        if (!usuarioDoc) {
            throw new Error('Usuario no encontrado');
        }
        return this.crearInstanciaUsuario(usuarioDoc);
    }
    /**
     * Obtiene usuario por correo electrónico
     */
    async obtenerPorCorreo(correo) {
        const usuarioDoc = await Usuario_model_1.default.findOne({
            'datos_personales.correo': correo.toLowerCase()
        }).select('-datos_personales.contraseña');
        if (!usuarioDoc) {
            throw new Error('Usuario no encontrado con ese correo');
        }
        return this.crearInstanciaUsuario(usuarioDoc);
    }
    /**
     * Obtiene usuario por CURP
     */
    async obtenerPorCURP(curp) {
        const usuarioDoc = await Usuario_model_1.default.findOne({
            'datos_personales.curp': curp.toUpperCase()
        }).select('-datos_personales.contraseña');
        if (!usuarioDoc) {
            throw new Error('Usuario no encontrado con ese CURP');
        }
        return this.crearInstanciaUsuario(usuarioDoc);
    }
    /**
     * Obtiene usuario por INE (específico para organizadores)
     */
    async obtenerPorINE(ine) {
        const usuarioDoc = await Usuario_model_1.default.findOne({
            tipo: 'organizador',
            'datos_especificos.ine': ine
        }).select('-datos_personales.contraseña');
        if (!usuarioDoc) {
            throw new Error('Organizador no encontrado con ese INE');
        }
        return this.crearInstanciaUsuario(usuarioDoc);
    }
    /**
     * Verifica si un correo ya está registrado
     */
    async verificarCorreoExistente(correo) {
        const existe = await Usuario_model_1.default.exists({
            'datos_personales.correo': correo.toLowerCase()
        });
        return !!existe;
    }
    /**
     * Verifica si un CURP ya está registrado
     */
    async verificarCURPExistente(curp) {
        const existe = await Usuario_model_1.default.exists({
            'datos_personales.curp': curp.toUpperCase()
        });
        return !!existe;
    }
    /**
     * Verifica si un INE ya está registrado (solo organizadores)
     */
    async verificarINEExistente(ine) {
        const existe = await Usuario_model_1.default.exists({
            tipo: 'organizador',
            'datos_especificos.ine': ine
        });
        return !!existe;
    }
    /**
     * Obtiene estadísticas generales de usuarios
     */
    async obtenerEstadisticas() {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        const inicioSemana = new Date(hoy);
        inicioSemana.setDate(hoy.getDate() - 7);
        const inicioMes = new Date(hoy);
        inicioMes.setMonth(hoy.getMonth() - 1);
        // Estadísticas básicas
        const [total, activos, inactivos, suspendidos, registrosHoy, registrosSemana, registrosMes] = await Promise.all([
            Usuario_model_1.default.countDocuments(),
            Usuario_model_1.default.countDocuments({ estado: 'activo' }),
            Usuario_model_1.default.countDocuments({ estado: 'inactivo' }),
            Usuario_model_1.default.countDocuments({ estado: 'suspendido' }),
            Usuario_model_1.default.countDocuments({ fecha_creacion: { $gte: hoy } }),
            Usuario_model_1.default.countDocuments({ fecha_creacion: { $gte: inicioSemana } }),
            Usuario_model_1.default.countDocuments({ fecha_creacion: { $gte: inicioMes } })
        ]);
        // Estadísticas por tipo de usuario
        const statsPorTipo = await Usuario_model_1.default.aggregate([
            {
                $group: {
                    _id: '$tipo',
                    count: { $sum: 1 }
                }
            }
        ]);
        // Convertir array a objeto
        const porTipo = {
            organizador: 0,
            participante: 0,
            entrenador: 0,
            arbitro: 0
        };
        statsPorTipo.forEach(stat => {
            const tipo = stat._id;
            if (porTipo[tipo] !== undefined) {
                porTipo[tipo] = stat.count;
            }
        });
        return {
            total,
            activos,
            inactivos,
            suspendidos,
            registrosHoy,
            registrosSemana,
            registrosMes,
            por_tipo: porTipo
        };
    }
    /**
     * Obtiene estadísticas detalladas por tipo y estado
     */
    async obtenerEstadisticasDetalladas() {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        const inicioSemana = new Date(hoy);
        inicioSemana.setDate(hoy.getDate() - 7);
        const inicioMes = new Date(hoy);
        inicioMes.setMonth(hoy.getMonth() - 1);
        // Estadísticas generales
        const [general, statsPorTipoEstado, crecimiento] = await Promise.all([
            // Estadísticas generales
            Usuario_model_1.default.aggregate([
                {
                    $group: {
                        _id: null,
                        total: { $sum: 1 },
                        activos: {
                            $sum: { $cond: [{ $eq: ['$estado', 'activo'] }, 1, 0] }
                        },
                        inactivos: {
                            $sum: { $cond: [{ $eq: ['$estado', 'inactivo'] }, 1, 0] }
                        },
                        suspendidos: {
                            $sum: { $cond: [{ $eq: ['$estado', 'suspendido'] }, 1, 0] }
                        }
                    }
                }
            ]),
            // Estadísticas por tipo y estado
            Usuario_model_1.default.aggregate([
                {
                    $group: {
                        _id: {
                            tipo: '$tipo',
                            estado: '$estado'
                        },
                        count: { $sum: 1 }
                    }
                }
            ]),
            // Crecimiento
            Promise.all([
                Usuario_model_1.default.countDocuments({ fecha_creacion: { $gte: hoy } }),
                Usuario_model_1.default.countDocuments({ fecha_creacion: { $gte: inicioSemana } }),
                Usuario_model_1.default.countDocuments({ fecha_creacion: { $gte: inicioMes } })
            ])
        ]);
        // Procesar estadísticas generales
        const statsGeneral = general[0] || {
            total: 0,
            activos: 0,
            inactivos: 0,
            suspendidos: 0
        };
        // Procesar estadísticas por tipo y estado
        const porTipo = {
            organizador: { total: 0, activos: 0, inactivos: 0, suspendidos: 0 },
            participante: { total: 0, activos: 0, inactivos: 0, suspendidos: 0 },
            entrenador: { total: 0, activos: 0, inactivos: 0, suspendidos: 0 },
            arbitro: { total: 0, activos: 0, inactivos: 0, suspendidos: 0 }
        };
        statsPorTipoEstado.forEach(stat => {
            const tipo = stat._id.tipo;
            const estado = stat._id.estado;
            const count = stat.count;
            if (porTipo[tipo]) {
                porTipo[tipo].total += count;
                porTipo[tipo][estado] = count;
            }
        });
        return {
            general: {
                total: statsGeneral.total,
                activos: statsGeneral.activos,
                inactivos: statsGeneral.inactivos,
                suspendidos: statsGeneral.suspendidos
            },
            por_tipo: porTipo,
            crecimiento: {
                hoy: crecimiento[0],
                semana: crecimiento[1],
                mes: crecimiento[2]
            }
        };
    }
    /**
     * Busca usuarios por múltiples criterios
     * @param tipo - Tipo de usuario a buscar
     * @param criterios - Criterios adicionales de búsqueda
     */
    async buscarUsuariosAvanzado(tipo, criterios) {
        const filtros = {
            tipo // Ahora el tipo es obligatorio
        };
        if (criterios.estado) {
            filtros.estado = criterios.estado;
        }
        if (criterios.fechaDesde || criterios.fechaHasta) {
            filtros.fecha_creacion = {};
            if (criterios.fechaDesde) {
                filtros.fecha_creacion.$gte = criterios.fechaDesde;
            }
            if (criterios.fechaHasta) {
                filtros.fecha_creacion.$lte = criterios.fechaHasta;
            }
        }
        if (criterios.municipio) {
            filtros['datos_personales.lugar_residencia.municipio'] = {
                $regex: criterios.municipio,
                $options: 'i'
            };
        }
        if (criterios.estadoResidencia) {
            filtros['datos_personales.lugar_residencia.estado'] = {
                $regex: criterios.estadoResidencia,
                $options: 'i'
            };
        }
        const usuariosDocs = await Usuario_model_1.default.find(filtros)
            .select('-datos_personales.contraseña')
            .sort({ fecha_creacion: -1 });
        return usuariosDocs.map(doc => this.crearInstanciaUsuario(doc));
    }
}
exports.default = new GetUsuarioService();
