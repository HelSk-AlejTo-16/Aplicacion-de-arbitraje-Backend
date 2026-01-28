"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// services/usuario/arbitro/actualizarArbitro.service.ts
const bcrypt_1 = __importDefault(require("bcrypt"));
const Usuario_model_1 = __importDefault(require("../../../models/BD/Usuario.model"));
const ArbitroValidator_1 = __importDefault(require("../validators/ArbitroValidator"));
class ActualizarArbitroService {
    async encriptarContraseña(contraseña) {
        const saltRounds = 12;
        return await bcrypt_1.default.hash(contraseña, saltRounds);
    }
    async obtenerArbitroPorId(identificador) {
        return await Usuario_model_1.default.findOne({
            tipo: 'arbitro',
            $or: [
                { id_usuario: identificador }
            ]
        });
    }
    async actualizarArbitro(identificador, datosOriginales) {
        console.log('📥 DATOS ORIGINALES:', JSON.stringify(datosOriginales, null, 2));
        // ✅ VALIDAR si los datos ya vienen anidados
        const yaEstaAnidado = !!(datosOriginales.datos_personales ||
            datosOriginales.datos_especificos ||
            datosOriginales.configuracion ||
            datosOriginales.estado);
        console.log('🔍 ¿Datos anidados?:', yaEstaAnidado);
        // Si ya vienen anidados, usar tal cual; si no, reconstruir
        const datos = yaEstaAnidado ? datosOriginales : this.reconstruirEstructura(datosOriginales);
        console.log('🔄 DATOS A USAR:', JSON.stringify(datos, null, 2));
        // 1. Buscar árbitro
        const usuario = await this.obtenerArbitroPorId(identificador);
        if (!usuario) {
            throw new Error('Árbitro no encontrado');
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
            const validacionCURP = ArbitroValidator_1.default.validarCURPCompleto(curpParaValidar, datosCompletos.nombre, datosCompletos.apellido_p, datosCompletos.apellido_m, datosCompletos.fecha_nacimiento, datosCompletos.sexo);
            if (!validacionCURP.valido) {
                throw new Error(`CURP inválido: ${validacionCURP.errores?.join(', ')}`);
            }
        }
        // 5. Construir y aplicar actualización
        const actualizacion = this.construirActualizacion(datos);
        console.log('📤 ACTUALIZACIÓN FINAL (dot notation):', JSON.stringify(actualizacion, null, 2));
        const usuarioActualizado = await Usuario_model_1.default.findByIdAndUpdate(usuario._id, { $set: actualizacion }, { new: true, runValidators: true });
        console.log('✅ Usuario actualizado:', !!usuarioActualizado);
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
            'fecha_nacimiento', 'curp', 'correo', 'telefono', 'sexo', 'foto',
            'contraseña', 'lugar_nacimiento'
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
        // 🔹 DATOS ESPECÍFICOS DEL ÁRBITRO
        const camposDatosArbitro = [
            'numero_licencia', 'documento_arbitro', 'disponible'
        ];
        const datosArbitro = {};
        let tieneAlgunCampoArbitro = false;
        for (const campo of camposDatosArbitro) {
            if (datosPlanos[campo] !== undefined) {
                datosArbitro[campo] = datosPlanos[campo];
                tieneAlgunCampoArbitro = true;
            }
        }
        // 🔹 ESTADÍSTICAS (dentro de datos_especificos)
        const camposEstadisticas = ['partidos_arbitrados', 'valoracion_promedio', 'años_experiencia'];
        const estadisticas = {};
        let tieneAlgunaEstadistica = false;
        for (const campo of camposEstadisticas) {
            if (datosPlanos[campo] !== undefined) {
                estadisticas[campo] = datosPlanos[campo];
                tieneAlgunaEstadistica = true;
            }
        }
        if (tieneAlgunaEstadistica) {
            datosArbitro.estadisticas = estadisticas;
        }
        if (tieneAlgunCampoArbitro) {
            datos.datos_especificos = datosArbitro;
        }
        // 🔹 ESTADO DEL USUARIO (activo/inactivo/suspendido)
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
        // 1. Actualizar estado del usuario (activo/inactivo/suspendido)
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
            'datos_personales.fecha_nacimiento'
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
exports.default = new ActualizarArbitroService();
