"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// services/usuario/entrenador/actualizarEntrenador.service.ts
const mongoose_1 = require("mongoose");
const bcrypt_1 = __importDefault(require("bcrypt"));
const Usuario_model_1 = __importDefault(require("../../../models/BD/Usuario.model"));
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
        console.log('🔍 SERVICIO - Datos recibidos:', JSON.stringify(datos, null, 2));
        const usuario = await this.obtenerEntrenadorPorId(identificador);
        if (!usuario) {
            throw new Error('Entrenador no encontrado');
        }
        console.log('✅ Usuario encontrado:', usuario.id_usuario);
        // Validar solo si vienen datos personales específicos
        if (datos.datos_personales) {
            // Validaciones básicas solo para los campos que vienen
            if (datos.datos_personales.correo) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(datos.datos_personales.correo)) {
                    throw new Error('El formato del correo no es válido');
                }
            }
            if (datos.datos_personales.sexo) {
                if (!['H', 'M', 'F'].includes(datos.datos_personales.sexo)) {
                    throw new Error('El sexo debe ser H, M o F');
                }
            }
        }
        // Validar correo único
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
        // Encriptar contraseña si se proporciona
        if (datos.datos_personales?.contraseña) {
            datos.datos_personales.contraseña = await this.encriptarContraseña(datos.datos_personales.contraseña);
        }
        // Validar CURP si hay cambios relevantes
        if (this.debeValidarCURP(datos.datos_personales)) {
            const datosCompletos = this.obtenerDatosCompletosParaCURP(datos.datos_personales, usuario);
            const curpParaValidar = datos.datos_personales?.curp || usuario.datos_personales.curp;
            // Solo validar CURP si EntrenadorValidator tiene este método
            if (typeof EntrenadorValidator_1.default.validarCURPCompleto === 'function') {
                const validacionCURP = EntrenadorValidator_1.default.validarCURPCompleto(curpParaValidar, datosCompletos.nombre, datosCompletos.apellido_p, datosCompletos.apellido_m, datosCompletos.fecha_nacimiento, datosCompletos.sexo);
                if (!validacionCURP.valido) {
                    throw new Error(`CURP inválido: ${validacionCURP.errores?.join(', ')}`);
                }
            }
        }
        // Convertir IDs de equipos a ObjectId si existen
        if (datos.equipos_asignados && Array.isArray(datos.equipos_asignados)) {
            datos.equipos_asignados = datos.equipos_asignados.map((id) => typeof id === 'string' ? new mongoose_1.Types.ObjectId(id) : id);
        }
        const actualizacion = this.construirActualizacion(datos);
        console.log('🔍 Actualización construida:', JSON.stringify(actualizacion, null, 2));
        const usuarioActualizado = await Usuario_model_1.default.findByIdAndUpdate(usuario._id, { $set: actualizacion }, { new: true, runValidators: true });
        console.log('✅ Usuario actualizado:', usuarioActualizado ? 'SI' : 'NO');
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
        console.log('🔍 DEBUG CURP - datosPersonales recibidos:', datosPersonales);
        let fechaNacimiento;
        if (datosPersonales?.fecha_nacimiento) {
            if (datosPersonales.fecha_nacimiento instanceof Date) {
                fechaNacimiento = datosPersonales.fecha_nacimiento;
            }
            else {
                const fechaStr = datosPersonales.fecha_nacimiento.toString();
                if (fechaStr.includes('T')) {
                    fechaNacimiento = new Date(fechaStr);
                }
                else {
                    fechaNacimiento = new Date(fechaStr + 'T12:00:00');
                }
            }
        }
        else {
            fechaNacimiento = usuario.datos_personales.fecha_nacimiento;
        }
        const datosCompletos = {
            nombre: datosPersonales?.nombre || usuario.datos_personales.nombre,
            apellido_p: datosPersonales?.apellido_p || usuario.datos_personales.apellido_p,
            apellido_m: datosPersonales?.apellido_m || usuario.datos_personales.apellido_m,
            fecha_nacimiento: fechaNacimiento,
            sexo: datosPersonales?.sexo || usuario.datos_personales.sexo
        };
        console.log('🔍 DEBUG CURP - datos completos finales:', datosCompletos);
        return datosCompletos;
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
        if (datos.configuracion) {
            this.aplanarObjeto(datos.configuracion, 'configuracion', actualizacion);
        }
        if (datos.certificaciones) {
            this.aplanarObjeto(datos.certificaciones, 'datos_especificos.certificaciones', actualizacion);
        }
        if (datos.equipos_asignados) {
            actualizacion['datos_especificos.equipos_asignados'] = datos.equipos_asignados;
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
                // NO APLANAR ObjectIds, Dates ni Arrays
                if (typeof value === 'object' &&
                    !(value instanceof Date) &&
                    !(value instanceof mongoose_1.Types.ObjectId) &&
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
exports.default = new PutEntrenadorService();
