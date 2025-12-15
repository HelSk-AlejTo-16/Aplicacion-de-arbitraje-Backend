"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// services/usuario/update/PutParticipanteService.ts
const bcrypt_1 = __importDefault(require("bcrypt"));
const Usuario_model_1 = __importDefault(require("../../../../models/BD/Usuario.model"));
const ParticipanteValidator_1 = __importDefault(require("../../validators/ParticipanteValidator"));
class PutParticipanteService {
    async encriptarContraseña(contraseña) {
        const saltRounds = 12;
        return await bcrypt_1.default.hash(contraseña, saltRounds);
    }
    async obtenerParticipantePorId(identificador) {
        return await Usuario_model_1.default.findOne({
            tipo: 'participante',
            $or: [
                { _id: identificador },
                { id_usuario: identificador }
            ]
        });
    }
    async actualizarParticipante(identificador, datos) {
        const validacion = ParticipanteValidator_1.default.validarActualizacionParticipante(datos);
        if (!validacion.valido) {
            throw new Error(validacion.errores?.join(', '));
        }
        const usuario = await this.obtenerParticipantePorId(identificador);
        if (!usuario) {
            throw new Error('Participante no encontrado');
        }
        const nuevoCorreo = datos.datos_personales?.correo;
        if (nuevoCorreo !== undefined && nuevoCorreo !== usuario.datos_personales.correo) {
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
            const validacionCURP = ParticipanteValidator_1.default.validarCURPCompleto(curpParaValidar, datosCompletos.nombre, datosCompletos.apellido_p, datosCompletos.apellido_m, datosCompletos.fecha_nacimiento, datosCompletos.genero // ✅ Ya no hay error
            );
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
            datosPersonales?.sexo ||
            datosPersonales?.genero);
    }
    obtenerDatosCompletosParaCURP(datosPersonales, usuario) {
        const sexo = (datosPersonales?.sexo || usuario.datos_personales.sexo);
        const genero = sexo === 'H' ? 'masculino' : 'femenino';
        // 🆕 Parsear fecha correctamente sin zona horaria
        let fechaNacimiento;
        if (datosPersonales?.fecha_nacimiento) {
            // Si viene como string, parsearlo sin zona horaria
            if (typeof datosPersonales.fecha_nacimiento === 'string') {
                const [year, month, day] = datosPersonales.fecha_nacimiento.split('-').map(Number);
                fechaNacimiento = new Date(year, month - 1, day); // mes es 0-indexed
            }
            else {
                fechaNacimiento = new Date(datosPersonales.fecha_nacimiento);
            }
        }
        else {
            fechaNacimiento = usuario.datos_personales.fecha_nacimiento;
        }
        return {
            nombre: datosPersonales?.nombre || usuario.datos_personales.nombre,
            apellido_p: datosPersonales?.apellido_p || usuario.datos_personales.apellido_p,
            apellido_m: datosPersonales?.apellido_m || usuario.datos_personales.apellido_m,
            fecha_nacimiento: fechaNacimiento,
            genero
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
            this.aplanarObjeto(datos.datos_personales, 'datos_personales', actualizacion);
        }
        if (datos.datos_tutor) {
            this.aplanarObjeto(datos.datos_tutor, 'datos_tutor', actualizacion);
        }
        if (datos.documentos) {
            this.aplanarObjeto(datos.documentos, 'documentos', actualizacion);
        }
        if (datos.categoria) {
            this.aplanarObjeto(datos.categoria, 'categoria', actualizacion);
        }
        if (datos.configuracion) {
            this.aplanarObjeto(datos.configuracion, 'configuracion', actualizacion);
        }
        if (datos.datos_especificos) {
            this.aplanarObjeto(datos.datos_especificos, 'datos_especificos', actualizacion);
        }
        this.convertirFechas(actualizacion);
        return actualizacion;
    }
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
exports.default = new PutParticipanteService();
