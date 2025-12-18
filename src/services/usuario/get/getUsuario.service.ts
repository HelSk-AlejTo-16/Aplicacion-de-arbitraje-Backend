import Usuario, { IUsuario } from '../../../models/BD/Usuario.model';
import { Types } from 'mongoose';
import { UsuarioFactory } from '../../../factories/user_factory/UsuarioFactory.factory';

export interface FiltrosArbitro {
    estado?: 'activo' | 'inactivo' | 'suspendido';
    disponible?: boolean;
    valoracion_min?: number;
    valoracion_max?: number;
    experiencia_min?: number;
    experiencia_max?: number;
    search?: string;
}

export interface OpcionesPaginacion {
    pagina: number;
    limite: number;
    ordenarPor?: string;
    orden?: 'asc' | 'desc';
}
class GetUsuarioService {

    /**
     * Convierte un documento de MongoDB a la clase específica del usuario
     */
    private crearInstanciaUsuario(usuarioDoc: IUsuario): any {
        const datos = usuarioDoc.toObject();
        return UsuarioFactory.crearUsuario(usuarioDoc.tipo, usuarioDoc);
    }

    /**
     * Obtiene usuarios con instancias de sus clases específicas
     * @param tipo - Tipo de usuario a buscar: 'organizador', 'participante', 'entrenador', 'arbitro'
     * @param pagina - Número de página
     * @param limite - Cantidad de resultados por página
     * @param estado - Estado del usuario: 'activo', 'inactivo', 'suspendido'
     * @param busqueda - Término de búsqueda
     */
    async obtenerTodos(
        tipo: 'organizador' | 'participante' | 'entrenador' | 'arbitro',
        pagina: number = 1,
        limite: number = 10,
        estado?: 'activo' | 'inactivo' | 'suspendido',
        busqueda?: string
    ): Promise<{
        usuarios: any[];
        total: number;
        pagina: number;
        totalPaginas: number;
    }> {
        const filtros: any = {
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
            Usuario.find(filtros)
                .select('-datos_personales.contraseña')
                .sort({ fecha_actualizacion: -1 })
                .skip(skip)
                .limit(limite),
            Usuario.countDocuments(filtros)
        ]);

        // Convertir a instancias específicas
        const usuarios = usuariosDocs.map(doc => this.crearInstanciaUsuario(doc));

        const totalPaginas = Math.ceil(total / limite);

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
    async obtenerPorId(id: string): Promise<any> {
        const usuarioDoc = await Usuario.findOne({ id_usuario: id })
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
    async obtenerPorClaveOrganizacion(
        clave: string,
        tipo: 'organizador' | 'participante' | 'entrenador' | 'arbitro'
    ): Promise<any> {
        const usuarioDoc = await Usuario.findOne({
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
    async obtenerTodosPorClaveYTipo(
        clave: string,
        tipo: 'organizador' | 'participante' | 'entrenador' | 'arbitro'
    ): Promise<any[]> {

        const usuariosDocs = await Usuario.find({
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
    async obtenerPorIdOClave(identificador: string): Promise<any> {
        const esObjectIdValido = Types.ObjectId.isValid(identificador);

        const query: { $or: any[] } = {
            $or: [
                { clave_organizacion: identificador },
                { id_usuario: identificador },
                { 'datos_personales.correo': identificador }
            ]
        };

        if (esObjectIdValido) {
            query.$or.push({ _id: identificador });
        }

        const usuarioDoc = await Usuario.findOne(query)
            .select('-datos_personales.contraseña');

        if (!usuarioDoc) {
            throw new Error('Usuario no encontrado');
        }

        return this.crearInstanciaUsuario(usuarioDoc);
    }

    /**
     * Obtiene usuario por correo electrónico
     */
    async obtenerPorCorreo(correo: string): Promise<any> {
        const usuarioDoc = await Usuario.findOne({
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
    async obtenerPorCURP(curp: string): Promise<any> {
        const usuarioDoc = await Usuario.findOne({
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
    async obtenerPorINE(ine: string): Promise<any> {
        const usuarioDoc = await Usuario.findOne({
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
    async verificarCorreoExistente(correo: string): Promise<boolean> {
        const existe = await Usuario.exists({
            'datos_personales.correo': correo.toLowerCase()
        });
        return !!existe;
    }

    /**
     * Verifica si un CURP ya está registrado
     */
    async verificarCURPExistente(curp: string): Promise<boolean> {
        const existe = await Usuario.exists({
            'datos_personales.curp': curp.toUpperCase()
        });
        return !!existe;
    }

    /**
     * Verifica si un INE ya está registrado (solo organizadores)
     */
    async verificarINEExistente(ine: string): Promise<boolean> {
        const existe = await Usuario.exists({
            tipo: 'organizador',
            'datos_especificos.ine': ine
        });
        return !!existe;
    }

    /**
     * Obtiene estadísticas generales de usuarios
     */
    async obtenerEstadisticas(): Promise<{
        total: number;
        activos: number;
        inactivos: number;
        suspendidos: number;
        registrosHoy: number;
        registrosSemana: number;
        registrosMes: number;
        por_tipo: {
            organizador: number;
            participante: number;
            entrenador: number;
            arbitro: number;
        };
    }> {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);

        const inicioSemana = new Date(hoy);
        inicioSemana.setDate(hoy.getDate() - 7);

        const inicioMes = new Date(hoy);
        inicioMes.setMonth(hoy.getMonth() - 1);

        // Estadísticas básicas
        const [
            total,
            activos,
            inactivos,
            suspendidos,
            registrosHoy,
            registrosSemana,
            registrosMes
        ] = await Promise.all([
            Usuario.countDocuments(),
            Usuario.countDocuments({ estado: 'activo' }),
            Usuario.countDocuments({ estado: 'inactivo' }),
            Usuario.countDocuments({ estado: 'suspendido' }),
            Usuario.countDocuments({ fecha_creacion: { $gte: hoy } }),
            Usuario.countDocuments({ fecha_creacion: { $gte: inicioSemana } }),
            Usuario.countDocuments({ fecha_creacion: { $gte: inicioMes } })
        ]);

        // Estadísticas por tipo de usuario
        const statsPorTipo = await Usuario.aggregate([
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
            const tipo = stat._id as 'organizador' | 'participante' | 'entrenador' | 'arbitro';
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
    async obtenerEstadisticasDetalladas(): Promise<{
        general: {
            total: number;
            activos: number;
            inactivos: number;
            suspendidos: number;
        };
        por_tipo: {
            organizador: {
                total: number;
                activos: number;
                inactivos: number;
                suspendidos: number;
            };
            participante: {
                total: number;
                activos: number;
                inactivos: number;
                suspendidos: number;
            };
            entrenador: {
                total: number;
                activos: number;
                inactivos: number;
                suspendidos: number;
            };
            arbitro: {
                total: number;
                activos: number;
                inactivos: number;
                suspendidos: number;
            };
        };
        crecimiento: {
            hoy: number;
            semana: number;
            mes: number;
        };
    }> {
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);

        const inicioSemana = new Date(hoy);
        inicioSemana.setDate(hoy.getDate() - 7);

        const inicioMes = new Date(hoy);
        inicioMes.setMonth(hoy.getMonth() - 1);

        // Estadísticas generales
        const [general, statsPorTipoEstado, crecimiento] = await Promise.all([
            // Estadísticas generales
            Usuario.aggregate([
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
            Usuario.aggregate([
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
                Usuario.countDocuments({ fecha_creacion: { $gte: hoy } }),
                Usuario.countDocuments({ fecha_creacion: { $gte: inicioSemana } }),
                Usuario.countDocuments({ fecha_creacion: { $gte: inicioMes } })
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
            const tipo = stat._id.tipo as 'organizador' | 'participante' | 'entrenador' | 'arbitro';
            const estado = stat._id.estado as 'activos' | 'inactivos' | 'suspendidos';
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
    async buscarUsuariosAvanzado(
        tipo: 'organizador' | 'participante' | 'entrenador' | 'arbitro',
        criterios: {
            estado?: string;
            fechaDesde?: Date;
            fechaHasta?: Date;
            municipio?: string;
            estadoResidencia?: string;
        }
    ): Promise<any[]> {
        const filtros: any = {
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

        const usuariosDocs = await Usuario.find(filtros)
            .select('-datos_personales.contraseña')
            .sort({ fecha_creacion: -1 });

        return usuariosDocs.map(doc => this.crearInstanciaUsuario(doc));
    }
}

export default new GetUsuarioService();