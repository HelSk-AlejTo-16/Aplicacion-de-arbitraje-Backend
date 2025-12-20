"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// services/usuario/organizador/actualizarOrganizador.service.ts
const bcrypt_1 = __importDefault(require("bcrypt"));
const Usuario_model_1 = __importDefault(require("../../../models/BD/Usuario.model"));
const OrganizadorValidator_1 = __importDefault(require("../validators/OrganizadorValidator"));
class ActualizarOrganizadorService {
    async encriptarContraseña(contraseña) {
        const saltRounds = 12;
        return await bcrypt_1.default.hash(contraseña, saltRounds);
    }
    async obtenerOrganizadorPorId(identificador) {
        return await Usuario_model_1.default.findOne({
            tipo: 'organizador',
            $or: [
                { id_usuario: identificador },
                { clave_organizacion: identificador }
            ]
        });
    }
    async actualizarOrganizador(identificador, datosOriginales) {
        console.log('🔍 ACTUALIZAR ORGANIZADOR - Datos ORIGINALES recibidos:', JSON.stringify(datosOriginales, null, 2));
        // 🔥 RECONSTRUIR estructura correcta desde datos planos
        const datos = this.reconstruirEstructura(datosOriginales);
        console.log('🔍 ACTUALIZAR ORGANIZADOR - Datos RECONSTRUIDOS:', JSON.stringify(datos, null, 2));
        // 1. Buscar organizador
        const usuario = await this.obtenerOrganizadorPorId(identificador);
        if (!usuario) {
            throw new Error('Organizador no encontrado');
        }
        // 2. Verificar correo único si se está actualizando
        if (datos.datos_personales?.correo &&
            datos.datos_personales.correo !== usuario.datos_personales.correo) {
            const correoExiste = await Usuario_model_1.default.findOne({
                'datos_personales.correo': datos.datos_personales.correo,
                _id: { $ne: usuario._id }
            });
            if (correoExiste) {
                throw new Error('Ya existe un usuario con ese correo');
            }
        }
        // 3. Encriptar contraseña si se está actualizando
        if (datos.datos_personales?.contraseña) {
            datos.datos_personales.contraseña = await this.encriptarContraseña(datos.datos_personales.contraseña);
        }
        // 4. Validar CURP si se actualizan datos relacionados
        if (this.debeValidarCURP(datos.datos_personales)) {
            const datosCompletos = this.obtenerDatosCompletosParaCURP(datos.datos_personales, usuario);
            const curpParaValidar = datos.datos_personales?.curp || usuario.datos_personales.curp;
            const validacionCURP = OrganizadorValidator_1.default.validarCURPCompleto(curpParaValidar, datosCompletos.nombre, datosCompletos.apellido_p, datosCompletos.apellido_m, datosCompletos.fecha_nacimiento, datosCompletos.sexo);
            if (!validacionCURP.valido) {
                throw new Error(`CURP inválido: ${validacionCURP.errores?.join(', ')}`);
            }
        }
        // 5. 🔥 MAPEAR datos_organizacion a la estructura correcta
        if (datos.datos_organizacion) {
            if (!datos.datos_especificos) {
                datos.datos_especificos = {};
            }
            datos.datos_especificos.datos_organizacion = datos.datos_organizacion;
            delete datos.datos_organizacion;
        }
        // 6. Construir y aplicar actualización
        const actualizacion = this.construirActualizacion(datos);
        console.log('🔍 ACTUALIZACIÓN FINAL:', JSON.stringify(actualizacion, null, 2));
        const usuarioActualizado = await Usuario_model_1.default.findByIdAndUpdate(usuario._id, { $set: actualizacion }, { new: true, runValidators: true });
        return usuarioActualizado;
    }
    /**
     * 🔥 RECONSTRUIR: Convierte datos planos en estructura anidada correcta
     */
    reconstruirEstructura(datosPlanos) {
        const datos = {};
        // 🔹 DATOS PERSONALES
        const camposDatosPersonales = [
            'nombre', 'apellido_paterno', 'apellido_materno', 'apellido_p', 'apellido_m',
            'fecha_nacimiento', 'curp', 'correo', 'telefono', 'sexo', 'foto', 'contraseña', 'lugar_nacimiento'
        ];
        const datosPersonales = {};
        let tieneAlgunCampoPersonal = false;
        for (const campo of camposDatosPersonales) {
            if (datosPlanos[campo] !== undefined) {
                // Normalizar apellidos
                if (campo === 'apellido_paterno') {
                    datosPersonales.apellido_p = datosPlanos[campo];
                }
                else if (campo === 'apellido_materno') {
                    datosPersonales.apellido_m = datosPlanos[campo];
                }
                else {
                    datosPersonales[campo] = datosPlanos[campo];
                }
                tieneAlgunCampoPersonal = true;
            }
        }
        // 🔹 LUGAR DE RESIDENCIA (dentro de datos_personales)
        const camposLugarResidencia = ['cp', 'calle', 'colonia', 'municipio', 'estado', 'pais'];
        const lugarResidencia = {};
        let tieneAlgunCampoLugar = false;
        for (const campo of camposLugarResidencia) {
            if (datosPlanos[campo] !== undefined) {
                // Normalizar 'cp' a 'codigo_postal'
                if (campo === 'cp') {
                    lugarResidencia.codigo_postal = datosPlanos[campo];
                }
                else {
                    lugarResidencia[campo] = datosPlanos[campo];
                }
                tieneAlgunCampoLugar = true;
            }
        }
        if (tieneAlgunCampoLugar) {
            datosPersonales.lugar_residencia = lugarResidencia;
        }
        if (tieneAlgunCampoPersonal) {
            datos.datos_personales = datosPersonales;
        }
        // 🔹 DATOS ORGANIZACIÓN
        const camposDatosOrganizacion = [
            'nombre_organizacion', 'rfc', 'giro', 'telefono_empresa',
            'pagina_web', 'ine', 'fecha_creacion_organizacion'
        ];
        const datosOrganizacion = {};
        let tieneAlgunCampoOrg = false;
        for (const campo of camposDatosOrganizacion) {
            if (datosPlanos[campo] !== undefined) {
                datosOrganizacion[campo] = datosPlanos[campo];
                tieneAlgunCampoOrg = true;
            }
        }
        // 🔹 REDES SOCIALES (dentro de datos_organizacion)
        const camposRedes = ['facebook', 'twitter', 'instagram'];
        const redesSociales = {};
        let tieneAlgunaRed = false;
        for (const campo of camposRedes) {
            if (datosPlanos[campo] !== undefined) {
                redesSociales[campo] = datosPlanos[campo];
                tieneAlgunaRed = true;
            }
        }
        if (tieneAlgunaRed) {
            datosOrganizacion.redes_sociales = redesSociales;
        }
        if (tieneAlgunCampoOrg) {
            datos.datos_organizacion = datosOrganizacion;
        }
        // 🔹 ESTADO DEL USUARIO (activo/inactivo) - Solo si viene explícitamente
        // Nota: esto debe venir como 'estado_usuario' para diferenciarlo del estado geográfico
        if (datosPlanos.estado_usuario !== undefined) {
            datos.estado = datosPlanos.estado_usuario;
        }
        // 🔹 CONFIGURACIÓN (si viene)
        if (datosPlanos.configuracion !== undefined) {
            datos.configuracion = datosPlanos.configuracion;
        }
        return datos;
    }
    debeValidarCURP(datosPersonales) {
        return !!(datosPersonales?.curp ||
            datosPersonales?.nombre ||
            datosPersonales?.apellido_p ||
            datosPersonales?.apellido_m ||
            datosPersonales?.fecha_nacimiento ||
            datosPersonales?.sexo);
    }
    obtenerDatosCompletosParaCURP(datosPersonales, usuario) {
        return {
            nombre: datosPersonales?.nombre || usuario.datos_personales.nombre,
            apellido_p: datosPersonales?.apellido_p || usuario.datos_personales.apellido_p,
            apellido_m: datosPersonales?.apellido_m || usuario.datos_personales.apellido_m,
            fecha_nacimiento: datosPersonales?.fecha_nacimiento
                ? new Date(datosPersonales.fecha_nacimiento)
                : usuario.datos_personales.fecha_nacimiento,
            sexo: datosPersonales?.sexo || usuario.datos_personales.sexo
        };
    }
    /**
     * Construye el objeto de actualización usando dot notation de MongoDB.
     */
    construirActualizacion(datos) {
        const actualizacion = {
            fecha_actualizacion: new Date()
        };
        // 1. Actualizar estado del usuario (activo/inactivo)
        if (datos.estado) {
            actualizacion.estado = datos.estado;
        }
        // 2. Actualizar datos_personales
        if (datos.datos_personales) {
            this.aplanarObjeto(datos.datos_personales, 'datos_personales', actualizacion);
        }
        // 3. Actualizar configuracion
        if (datos.configuracion) {
            this.aplanarObjeto(datos.configuracion, 'configuracion', actualizacion);
        }
        // 4. Actualizar datos_especificos
        if (datos.datos_especificos) {
            this.aplanarObjeto(datos.datos_especificos, 'datos_especificos', actualizacion);
        }
        // Convertir fechas
        this.convertirFechas(actualizacion);
        return actualizacion;
    }
    /**
     * Aplana un objeto usando dot notation para MongoDB
     */
    aplanarObjeto(objeto, prefijo, resultado) {
        for (const [key, value] of Object.entries(objeto)) {
            if (value !== undefined && value !== null) {
                const nuevaClave = `${prefijo}.${key}`;
                if (typeof value === 'object' &&
                    !(value instanceof Date) &&
                    !Array.isArray(value) &&
                    Object.keys(value).length > 0) {
                    this.aplanarObjeto(value, nuevaClave, resultado);
                }
                else {
                    resultado[nuevaClave] = value;
                }
            }
        }
    }
    /**
     * Convierte strings de fecha a objetos Date
     */
    convertirFechas(actualizacion) {
        const camposFecha = [
            'datos_personales.fecha_nacimiento',
            'datos_especificos.datos_organizacion.fecha_creacion_organizacion'
        ];
        for (const campo of camposFecha) {
            if (actualizacion[campo] && typeof actualizacion[campo] === 'string') {
                actualizacion[campo] = new Date(actualizacion[campo]);
            }
        }
    }
    obtenerUsuarioSinContraseña(usuario) {
        const user = usuario.toObject();
        if (user.datos_personales) {
            delete user.datos_personales.contraseña;
        }
        return user;
    }
}
exports.default = new ActualizarOrganizadorService();
