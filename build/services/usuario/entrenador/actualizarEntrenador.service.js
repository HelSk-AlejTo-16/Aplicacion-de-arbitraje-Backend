"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const bcrypt_1 = __importDefault(require("bcrypt"));
const Usuario_model_1 = __importDefault(require("../../../models/BD/Usuario.model"));
const ArbitroValidator_1 = __importDefault(require("../validators/ArbitroValidator"));
const EntrenadorValidator_1 = __importDefault(require("../validators/EntrenadorValidator"));
class PutEntrenadorService {
    async encriptarContraseña(contraseña) {
        const saltRounds = 12;
        return await bcrypt_1.default.hash(contraseña, saltRounds);
    }
    async obtenerEntrenadorPorId(identificador) {
        return await Usuario_model_1.default.findOne({
            tipo: 'entrenador',
            $or: [
                { id_usuario: identificador }
            ]
        });
    }
    async actualizarEntrenador(identificador, datos) {
        const validacion = EntrenadorValidator_1.default.validarDatosEntrenador(datos);
        if (!validacion.valido) {
            throw new Error(validacion.errores?.join(', '));
        }
        const usuario = await this.obtenerEntrenadorPorId(identificador);
        if (!usuario) {
            throw new Error('Árbitro no encontrado');
        }
        const nuevoCorreo = datos.datos_personales?.correo;
        console.log(nuevoCorreo);
        console.log(usuario.datos_personales.correo);
        if (nuevoCorreo !== undefined &&
            nuevoCorreo !== usuario.datos_personales.correo) {
            const correoExiste = await Usuario_model_1.default.findOne({
                'datos_personales.correo': nuevoCorreo,
                _id: { $ne: usuario._id }
            });
            if (correoExiste) {
                throw new Error('Ya existe un usuario con ese correo');
            }
        }
        if (datos.datos_personales?.contraseña) {
            datos.datos_personales.contraseña = await this.encriptarContraseña(datos.datos_personales.contraseña);
        }
        if (this.debeValidarCURP(datos.datos_personales)) {
            const datosCompletos = this.obtenerDatosCompletosParaCURP(datos.datos_personales, usuario);
            const curpParaValidar = datos.datos_personales?.curp || usuario.datos_personales.curp;
            const validacionCURP = ArbitroValidator_1.default.validarCURPCompleto(curpParaValidar, datosCompletos.nombre, datosCompletos.apellido_p, datosCompletos.apellido_m, datosCompletos.fecha_nacimiento, datosCompletos.sexo);
            if (!validacionCURP.valido) {
                throw new Error(`CURP inválido: ${validacionCURP.errores?.join(', ')}`);
            }
        }
        const actualizacion = this.construirActualizacion(datos);
        const usuarioActualizado = await Usuario_model_1.default.findByIdAndUpdate(usuario._id, { $set: actualizacion }, { new: true, runValidators: true });
        return usuarioActualizado;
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
    construirActualizacion(datos) {
        const actualizacion = {
            fecha_actualizacion: new Date()
        };
        if (datos.estado) {
            actualizacion.estado = datos.estado;
        }
        if (datos.datos_personales) {
            this.aplanarObjeto(datos.datos_personales, `datos_personales`, actualizacion);
        }
        if (datos.configuracion) {
            this.aplanarObjeto(datos.configuracion, `configuracion`, actualizacion);
        }
        if (datos.datos_especificos) {
            this.aplanarObjeto(datos.datos_especificos, `datos_especificos`, actualizacion);
        }
        this.convertirFechas(actualizacion);
        return actualizacion;
    }
    aplanarObjeto(objeto, prefijo, resultado) {
        for (const [key, value] of Object.entries(objeto)) {
            if (value !== undefined && value !== null) {
                const nuevaClave = `${prefijo}.${key}`;
                if (typeof value === 'object' && !(value instanceof Date) && !Array.isArray(value) && Object.keys(value).length > 0) {
                    this.aplanarObjeto(value, nuevaClave, resultado);
                }
                else {
                    resultado[nuevaClave] = value;
                }
            }
        }
    }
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
exports.default = new PutEntrenadorService();
