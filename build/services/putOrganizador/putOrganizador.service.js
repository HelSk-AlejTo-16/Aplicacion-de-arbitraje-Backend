"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// service/putOrganizador.service.ts
const bcrypt_1 = __importDefault(require("bcrypt"));
const Organizador_1 = __importDefault(require("../../models/BD/Organizador"));
class PutOrganizadorService {
    /*Encriptación de contraseña */
    async encriptarContraseña(contraseña) {
        const saltRound = 12;
        return await bcrypt_1.default.hash(contraseña, saltRound);
    }
    validarFormatoCURP(curp) {
        const curpRegex = /^[A-Z]{4}\d{6}[HM][A-Z]{5}[0-9A-Z]\d$/;
        return curpRegex.test(curp);
    }
    /**
     * Validación completa del CURP contra datos personales
     */
    validarCURPCompleto(curp, nombre, apellidoP, apellidoM, fechaNacimiento, sexo) {
        const errores = [];
        if (!this.validarFormatoCURP(curp)) {
            errores.push('El formato del CURP no es válido');
            return { valido: false, errores };
        }
        curp = curp.toUpperCase();
        const curpApellidoP = curp.substring(0, 2);
        const curpApellidoM = curp.charAt(2);
        const curpNombre = curp.charAt(3);
        const curpFecha = curp.substring(4, 10);
        const curpSexo = curp.charAt(10);
        const primeraLetraApellidoP = this.obtenerPrimeraLetra(apellidoP);
        const primeraVocalApellidoP = this.obtenerPrimeraVocal(apellidoP);
        if (curpApellidoP.charAt(0) !== primeraLetraApellidoP) {
            errores.push(`La primera letra del apellido paterno no coincide`);
        }
        if (curpApellidoP.charAt(1) !== primeraVocalApellidoP) {
            errores.push(`La primera vocal del apellido paterno no coincide`);
        }
        const primeraLetraApellidoM = this.obtenerPrimeraLetra(apellidoM);
        if (curpApellidoM !== primeraLetraApellidoM) {
            errores.push(`La inicial del apellido materno no coincide`);
        }
        const primeraLetraNombre = this.obtenerPrimeraLetra(nombre);
        if (curpNombre !== primeraLetraNombre) {
            errores.push(`La inicial del nombre no coincide`);
        }
        const año = fechaNacimiento.getUTCFullYear();
        const mes = String(fechaNacimiento.getUTCMonth() + 1).padStart(2, '0');
        const dia = String(fechaNacimiento.getUTCDate()).padStart(2, '0');
        const añoCorto = String(año).substring(2, 4);
        const fechaEsperada = `${añoCorto}${mes}${dia}`;
        if (curpFecha !== fechaEsperada) {
            errores.push(`La fecha de nacimiento no coincide`);
        }
        if (curpSexo !== sexo) {
            errores.push(`El sexo no coincide`);
        }
        return {
            valido: errores.length === 0,
            errores
        };
    }
    /**
     * Obtiene la primera letra de una cadena
     */
    obtenerPrimeraLetra(texto) {
        texto = texto.toUpperCase().trim();
        texto = texto.replace(/Ñ/g, 'X');
        texto = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return texto.charAt(0);
    }
    /**
     * Obtiene la primera vocal de una cadena
     */
    obtenerPrimeraVocal(texto) {
        texto = texto.toUpperCase().trim();
        texto = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const vocales = ['A', 'E', 'I', 'O', 'U'];
        for (let i = 1; i < texto.length; i++) {
            if (vocales.includes(texto.charAt(i))) {
                return texto.charAt(i);
            }
        }
        return 'X';
    }
    /**
     * Valida que los campos obligatorios de lugar_residencia estén presentes
     */
    validarLugarResidencia(lugar_residencia) {
        if (!lugar_residencia) {
            throw new Error('El lugar de residencia es obligatorio');
        }
        const errores = [];
        if (!lugar_residencia.calle?.trim()) {
            errores.push('La calle es obligatoria');
        }
        if (!lugar_residencia.municipio?.trim()) {
            errores.push('El municipio es obligatorio');
        }
        if (!lugar_residencia.estado?.trim()) {
            errores.push('El estado es obligatorio');
        }
        if (!lugar_residencia.pais?.trim()) {
            errores.push('El país es obligatorio');
        }
        if (errores.length > 0) {
            throw new Error(`Errores en lugar_residencia: ${errores.join(', ')}`);
        }
    }
    /**
     * Obtiene un organizador por ID o clave_organizacion
     */
    async obtenerOrganizadorPorId(identificador) {
        return await Organizador_1.default.findOne({
            $or: [
                { _id: identificador },
                { clave_organizacion: identificador }
            ]
        });
    }
    /**
     * Actualiza un organizador existente
     * @param id - ID del organizador o clave_organizacion
     * @param datos - Datos a actualizar (parciales)
     */
    async actualizarOrganizador(identificador, datos) {
        // 1. Buscar organizador
        const organizador = await this.obtenerOrganizadorPorId(identificador);
        if (!organizador) {
            throw new Error('Organizador no encontrado');
        }
        // 2. Verificar correo único si se está actualizando
        if (datos.datos_personales?.correo &&
            datos.datos_personales.correo !== organizador.datos_personales.correo) {
            const correoExiste = await Organizador_1.default.findOne({
                'datos_personales.correo': datos.datos_personales.correo,
                _id: { $ne: organizador._id }
            });
            if (correoExiste) {
                throw new Error('Ya existe un organizador con ese correo');
            }
        }
        // 3. Encriptar contraseña si se está actualizando
        if (datos.datos_personales?.contraseña) {
            datos.datos_personales.contraseña = await this.encriptarContraseña(datos.datos_personales.contraseña);
        }
        // 4. Validar CURP si se actualizan datos relacionados
        if (datos.datos_personales) {
            const { nombre, apellido_p, apellido_m, fecha_nacimiento, sexo } = datos.datos_personales;
            if (nombre || apellido_p || apellido_m || fecha_nacimiento || sexo) {
                const validacionCURP = this.validarCURPCompleto(organizador.datos_personales.curp, nombre || organizador.datos_personales.nombre, apellido_p || organizador.datos_personales.apellido_p, apellido_m || organizador.datos_personales.apellido_m, fecha_nacimiento
                    ? new Date(fecha_nacimiento)
                    : organizador.datos_personales.fecha_nacimiento, sexo || organizador.datos_personales.sexo);
                if (!validacionCURP.valido) {
                    throw new Error(`CURP inválido: ${validacionCURP.errores.join(', ')}`);
                }
            }
        }
        // 5. Validar lugar_residencia si se está actualizando
        if (datos.datos_personales?.lugar_residencia) {
            const residenciaCompleta = {
                cp: organizador.datos_personales.lugar_residencia.cp,
                calle: organizador.datos_personales.lugar_residencia.calle,
                colonia: organizador.datos_personales.lugar_residencia.colonia,
                municipio: organizador.datos_personales.lugar_residencia.municipio,
                estado: organizador.datos_personales.lugar_residencia.estado,
                pais: organizador.datos_personales.lugar_residencia.pais,
                ...datos.datos_personales.lugar_residencia // Sobreescribir con los nuevos valores
            };
            this.validarLugarResidencia(residenciaCompleta);
        }
        // 6. Construir objeto de actualización
        const actualizacion = {
            fecha_actualizacion: new Date()
        };
        // Actualizar datos_personales
        if (datos.datos_personales) {
            for (const [key, value] of Object.entries(datos.datos_personales)) {
                if (key === 'lugar_residencia' && value) {
                    // Actualizar lugar_residencia campo por campo
                    for (const [subKey, subValue] of Object.entries(value)) {
                        if (subValue !== undefined) {
                            actualizacion[`datos_personales.lugar_residencia.${subKey}`] = subValue;
                        }
                    }
                }
                else if (key === 'fecha_nacimiento' && value && (typeof value === 'string' || typeof value === 'number' || value instanceof Date)) {
                    // Asegurar que value sea string | number | Date antes de pasarlo a new Date
                    actualizacion[`datos_personales.${key}`] = new Date(value);
                }
                else if (key === 'fecha_nacimiento' && value) {
                    // Si llega un tipo inesperado (p.ej. objeto), lo ignoramos o se puede manejar según la lógica necesaria
                }
                else if (value !== undefined) {
                    actualizacion[`datos_personales.${key}`] = value;
                }
            }
        }
        // Actualizar datos_organizacion
        if (datos.datos_organizacion) {
            for (const [key, value] of Object.entries(datos.datos_organizacion)) {
                if (value !== undefined) {
                    if (key === 'fecha_creacion_organizacion') {
                        actualizacion[`datos_organizacion.${key}`] = new Date(value);
                    }
                    else {
                        actualizacion[`datos_organizacion.${key}`] = value;
                    }
                }
            }
        }
        // Actualizar contacto
        if (datos.contacto) {
            for (const [key, value] of Object.entries(datos.contacto)) {
                if (value !== undefined) {
                    actualizacion[`contacto.${key}`] = value;
                }
            }
        }
        // Actualizar configuracion
        if (datos.configuracion) {
            for (const [key, value] of Object.entries(datos.configuracion)) {
                if (value !== undefined) {
                    actualizacion[`configuracion.${key}`] = value;
                }
            }
        }
        // Actualizar estado
        if (datos.estado) {
            actualizacion.estado = datos.estado;
        }
        // 7. Aplicar actualización
        const organizadorActualizado = await Organizador_1.default.findByIdAndUpdate(organizador._id, { $set: actualizacion }, { new: true, runValidators: true });
        return organizadorActualizado;
    }
    /**
     * Obtiene un organizador sin la contraseña
     */
    obtenerOrganizadorSinContraseña(organizador) {
        const org = organizador.toObject();
        delete org.datos_personales.contraseña;
        return org;
    }
}
exports.default = new PutOrganizadorService();
