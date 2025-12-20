"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// services/usuario/participante/update/PutParticipanteService.ts
const mongoose_1 = require("mongoose");
const bcrypt_1 = __importDefault(require("bcrypt"));
const Usuario_model_1 = __importDefault(require("../../../../models/BD/Usuario.model"));
const ParticipanteValidator_1 = __importDefault(require("../../validators/ParticipanteValidator"));
const findCategoriaAuto_service_1 = require("../../../categoria/get/findCategoriaAuto.service");
class PutParticipanteService {
    async encriptarContraseña(contraseña) {
        const saltRounds = 12;
        return await bcrypt_1.default.hash(contraseña, saltRounds);
    }
    async obtenerParticipantePorId(identificador) {
        return await Usuario_model_1.default.findOne({
            tipo: 'participante',
            $or: [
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
        // VALIDACIÓN DE CATEGORÍA SI CAMBIA EDAD O SEXO
        const cambiaEdadOSexo = datos.datos_personales?.fecha_nacimiento ||
            datos.datos_personales?.sexo ||
            datos.categoria?.id_categoria;
        if (cambiaEdadOSexo) {
            console.log('🔍 Detectado cambio en edad/sexo/categoría, validando...');
            // Construir datos completos para validación
            const datosCompletosParaValidacion = {
                datos_personales: {
                    ...usuario.datos_personales,
                    ...datos.datos_personales
                },
                categoria: datos.categoria || usuario.datos_especificos?.categoria
            };
            // BUSCAR CATEGORÍA CORRECTA AUTOMÁTICAMENTE
            const categoriaCorrecta = await findCategoriaAuto_service_1.CategoriaAutoService.encontrarCategoriaAuto(datosCompletosParaValidacion);
            if (categoriaCorrecta) {
                console.log('✅ Categoría automática encontrada:', categoriaCorrecta.nombre_categoria);
                datos.categoria = {
                    id_categoria: categoriaCorrecta.id_categoria,
                    nombre_categoria: categoriaCorrecta.nombre_categoria
                };
                datosCompletosParaValidacion.categoria = categoriaCorrecta;
            }
            // NORMALIZAR SEXO PARA VALIDACIÓN
            const sexoOriginal = datosCompletosParaValidacion.datos_personales.sexo;
            let sexoNormalizado;
            if (sexoOriginal === 'H') {
                sexoNormalizado = 'masculino';
            }
            else if (sexoOriginal === 'M' || sexoOriginal === 'F') {
                sexoNormalizado = 'femenino';
            }
            else {
                sexoNormalizado = sexoOriginal;
            }
            // Crear copia con sexo normalizado SOLO para validación
            const datosParaValidacion = {
                ...datosCompletosParaValidacion,
                datos_personales: {
                    ...datosCompletosParaValidacion.datos_personales,
                    sexo: sexoNormalizado
                }
            };
            console.log('🔍 Validando con sexo normalizado:', sexoNormalizado);
            const validacionCategoria = await ParticipanteValidator_1.default.validarActualizacionConCategoria(datosParaValidacion, usuario);
            if (!validacionCategoria.valido) {
                throw new Error(validacionCategoria.errores?.join(' | '));
            }
        }
        // VALIDACIÓN DE CURP
        if (this.debeValidarCURP(datos.datos_personales)) {
            const datosCompletos = this.obtenerDatosCompletosParaCURP(datos.datos_personales, usuario);
            const curpParaValidar = datos.datos_personales?.curp || usuario.datos_personales.curp;
            const validacionCURP = ParticipanteValidator_1.default.validarCURPCompleto(curpParaValidar, datosCompletos.nombre, datosCompletos.apellido_p, datosCompletos.apellido_m, datosCompletos.fecha_nacimiento, datosCompletos.sexo);
            if (!validacionCURP.valido) {
                throw new Error(`CURP inválido: ${validacionCURP.errores?.join(', ')}`);
            }
        }
        // 🆕 CONVERTIR id_categoria A ObjectId ANTES DE CONSTRUIR ACTUALIZACIÓN
        if (datos.categoria?.id_categoria) {
            if (typeof datos.categoria.id_categoria === 'string') {
                console.log('🔄 Convirtiendo id_categoria de string a ObjectId');
                datos.categoria.id_categoria = new mongoose_1.Types.ObjectId(datos.categoria.id_categoria);
            }
        }
        const actualizacion = this.construirActualizacion(datos);
        console.log('🔍 Actualización final:', JSON.stringify(actualizacion, null, 2));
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
        if (datos.datos_tutor) {
            this.aplanarObjeto(datos.datos_tutor, 'datos_especificos.datos_tutor', actualizacion);
        }
        if (datos.documentos) {
            this.aplanarObjeto(datos.documentos, 'datos_especificos.documentos', actualizacion);
        }
        if (datos.categoria) {
            this.aplanarObjeto(datos.categoria, 'datos_especificos.categoria', actualizacion);
        }
        if (datos.configuracion) {
            this.aplanarObjeto(datos.configuracion, 'datos_especificos.configuracion', actualizacion);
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
                // 🆕 NO APLANAR ObjectIds ni Dates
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
exports.default = new PutParticipanteService();
