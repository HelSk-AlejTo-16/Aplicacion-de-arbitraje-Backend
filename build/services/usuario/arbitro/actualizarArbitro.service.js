"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// /services/arbitro/actualizarArbitro.service.ts
const bcrypt_1 = __importDefault(require("bcrypt"));
const Usuario_model_1 = __importDefault(require("../../../models/BD/Usuario.model"));
const ArbitroValidator_1 = __importDefault(require("../validators/ArbitroValidator"));
class PutArbitroService {
    /*Encriptación de contraseña */
    async encriptarContraseña(contraseña) {
        const saltRounds = 12;
        return await bcrypt_1.default.hash(contraseña, saltRounds);
    }
    /* Obtiene un organizador por ID o clave_organizacion */
    async obtenerArbitroPorId(identificador) {
        return await Usuario_model_1.default.findOne({
            tipo: 'arbitro',
            $or: [
                { _id: identificador },
                { 'datos_especificos.clave_organizacion': identificador }
            ]
        });
    }
    /*Actualiza un arbitro ya existente */
    async actualizarArbitro(identificador, datos) {
        // 1. Validar datos usando el OrganizadorValidator
        const validacion = ArbitroValidator_1.default.validarActualizacionArbitro(datos);
        if (!validacion.valido) {
            throw new Error(validacion.errores?.join(', '));
        }
        // 2. Buscar organizador
        const usuario = await this.obtenerArbitroPorId(identificador);
        if (!usuario) {
            throw new Error('Organizador no encontrado');
        }
        // 3. Verificar correo único si se está actualizando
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
        // 4. Encriptar contraseña si se está actualizando
        if (datos.datos_personales?.contraseña) {
            datos.datos_personales.contraseña = await this.encriptarContraseña(datos.datos_personales.contraseña);
        }
        // 5. Validar CURP si se actualizan datos relacionados
        if (this.debeValidarCURP(datos.datos_personales)) {
            const datosCompletos = this.obtenerDatosCompletosParaCURP(datos.datos_personales, usuario);
            const validacionCURP = ArbitroValidator_1.default.validarCURPCompleto(usuario.datos_personales.curp, datosCompletos.nombre, datosCompletos.apellido_p, datosCompletos.apellido_m, datosCompletos.fecha_nacimiento, datosCompletos.sexo);
            if (!validacionCURP.valido) {
                throw new Error(`CURP inválido: ${validacionCURP.errores?.join(', ')}`);
            }
        }
        // 6. Construir y aplicar actualización
        const actualizacion = this.construirActualizacion(datos, usuario);
        const usuarioActualizado = await Usuario_model_1.default.findByIdAndUpdate(usuario._id, { $set: actualizacion }, { new: true, runValidators: true });
        return usuarioActualizado;
    }
    /**
      * Determina si se debe validar el CURP basado en los datos actualizados
      */
    debeValidarCURP(datosPersonales) {
        return !!(datosPersonales?.nombre ||
            datosPersonales?.apellido_p ||
            datosPersonales?.apellido_m ||
            datosPersonales?.fecha_nacimiento ||
            datosPersonales?.sexo);
    }
    /**
     * Obtiene datos completos para validación CURP (combinando existentes y nuevos)
     */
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
     * Construye el objeto de actualización
     */
    construirActualizacion(datos, usuario) {
        const actualizacion = {
            fecha_actualizacion: new Date()
        };
        // Actualizar datos_personales
        if (datos.datos_personales) {
            for (const [key, value] of Object.entries(datos.datos_personales)) {
                if (key === 'lugar_residencia' && value) {
                    for (const [subKey, subValue] of Object.entries(value)) {
                        if (subValue !== undefined) {
                            actualizacion[`datos_personales.lugar_residencia.${subKey}`] = subValue;
                        }
                    }
                }
                else if (key === 'fecha_nacimiento' && value) {
                    actualizacion[`datos_personales.${key}`] = new Date(value);
                }
                else if (value !== undefined) {
                    actualizacion[`datos_personales.${key}`] = value;
                }
            }
        }
        // Actualizar datos específicos del arbitro
        if (datos.documento_arbitro || datos.numero_licencia) {
            const datosEspecificosActualizacion = {};
            if (datos.documento_arbitro) {
                datosEspecificosActualizacion.documento_arbitro = {
                    ...usuario.datos_especificos.documento_arbitro,
                    ...datos.documento_arbitro
                };
                if (datos.numero_licencia) {
                    datosEspecificosActualizacion.numero_licencia = datos.numero_licencia = {
                        ...usuario.datos_especificos.numero_licencia,
                        ...datos.documento_arbitro
                    };
                    actualizacion.datos_especificos = datosEspecificosActualizacion;
                }
                // Actualizar estado
                if (datos.estado) {
                    actualizacion.estado = datos.estado;
                }
                return actualizacion;
            }
        }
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
exports.default = new PutArbitroService();
