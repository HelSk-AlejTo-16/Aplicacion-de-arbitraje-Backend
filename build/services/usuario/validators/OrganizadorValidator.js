"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrganizadorValidator = void 0;
const UsuarioValidator_1 = __importDefault(require("./UsuarioValidator"));
class OrganizadorValidator {
    validarDatosOrganizador(datos) {
        const errores = [];
        const { datos_organizacion, contacto, datos_personales } = datos;
        if (!datos_organizacion?.nombre_organizacion) {
            errores.push('El nombre de la organización es requerido');
        }
        if (!contacto?.telefono_principal) {
            errores.push('El teléfono principal es requerido');
        }
        if (!datos_personales?.sexo) {
            errores.push('El sexo es requerido para organizadores');
        }
        if (datos_personales?.curp && datos_personales?.sexo) {
            const validacionCURP = this.validarCURPCompleto(datos_personales.curp, datos_personales.nombre, datos_personales.apellido_p, datos_personales.apellido_m, new Date(datos_personales.fecha_nacimiento), datos_personales.sexo);
            if (!validacionCURP.valido && validacionCURP.errores) {
                errores.push(`CURP inválido: ${validacionCURP.errores.join(', ')}`);
            }
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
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
            errores.push(`Primera letra apellido paterno: Esperado ${primeraLetraApellidoP}, En CURP: ${curpApellidoP.charAt(0)}`);
        }
        if (curpApellidoP.charAt(1) !== primeraVocalApellidoP) {
            errores.push(`Primera vocal apellido paterno: Esperado ${primeraVocalApellidoP}, En CURP: ${curpApellidoP.charAt(1)}`);
        }
        const primeraLetraApellidoM = this.obtenerPrimeraLetra(apellidoM);
        if (curpApellidoM !== primeraLetraApellidoM) {
            errores.push(`Inicial apellido materno: Esperado ${primeraLetraApellidoM}, En CURP: ${curpApellidoM}`);
        }
        const primeraLetraNombre = this.obtenerPrimeraLetra(nombre);
        if (curpNombre !== primeraLetraNombre) {
            errores.push(`Inicial nombre: Esperado ${primeraLetraNombre}, En CURP: ${curpNombre}`);
        }
        const año = fechaNacimiento.getUTCFullYear();
        const mes = String(fechaNacimiento.getUTCMonth() + 1).padStart(2, '0');
        const dia = String(fechaNacimiento.getUTCDate()).padStart(2, '0');
        const añoCorto = String(año).substring(2, 4);
        const fechaEsperada = `${añoCorto}${mes}${dia}`;
        if (curpFecha !== fechaEsperada) {
            errores.push(`Fecha nacimiento: Esperado ${fechaEsperada}, En CURP: ${curpFecha}`);
        }
        if (curpSexo !== sexo) {
            errores.push(`Sexo: Esperado ${sexo}, En CURP: ${curpSexo}`);
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    validarFormatoCURP(curp) {
        const curpRegex = /^[A-Z]{4}\d{6}[HM][A-Z]{5}[0-9A-Z]\d$/;
        return curpRegex.test(curp);
    }
    validarLugarResidencia(lugar_residencia) {
        if (!lugar_residencia) {
            return { valido: false, errores: ['El lugar de residencia es obligatorio'] };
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
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    validarLugarResidenciaActualizacion(lugar_residencia) {
        if (!lugar_residencia) {
            return { valido: true };
        }
        const errores = [];
        if (lugar_residencia.hasOwnProperty('municipio') && !lugar_residencia.municipio?.trim()) {
            errores.push('El municipio es obligatorio');
        }
        if (lugar_residencia.hasOwnProperty('estado') && !lugar_residencia.estado?.trim()) {
            errores.push('El estado es obligatorio');
        }
        if (lugar_residencia.hasOwnProperty('pais') && !lugar_residencia.pais?.trim()) {
            errores.push('El país es obligatorio');
        }
        if (lugar_residencia.hasOwnProperty('calle') && !lugar_residencia.calle?.trim()) {
            errores.push('La calle es obligatoria');
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    validarContactoOrganizador(contacto) {
        const errores = [];
        if (!contacto?.telefono_principal) {
            errores.push('El teléfono principal es requerido');
        }
        if (contacto.telefono_principal && !this.validarTelefono(contacto.telefono_principal)) {
            errores.push('El formato del teléfono principal no es válido');
        }
        if (contacto.telefono_emergencia && !this.validarTelefono(contacto.telefono_emergencia)) {
            errores.push('El formato del teléfono de emergencia no es válido');
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    validarDatosOrganizacion(datos_organizacion) {
        const errores = [];
        if (!datos_organizacion?.nombre_organizacion) {
            errores.push('El nombre de la organización es requerido');
        }
        if (datos_organizacion?.fecha_creacion_organizacion) {
            const fecha = new Date(datos_organizacion.fecha_creacion_organizacion);
            if (isNaN(fecha.getTime())) {
                errores.push('El formato de fecha_creacion_organizacion no es válido');
            }
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    validarConfiguracion(configuracion) {
        const errores = [];
        if (configuracion?.idioma && !['es', 'en'].includes(configuracion.idioma)) {
            errores.push('El idioma debe ser "es" o "en"');
        }
        if (configuracion?.notificaciones_email && typeof configuracion.notificaciones_email !== 'boolean') {
            errores.push('notificaciones_email debe ser un valor booleano');
        }
        if (configuracion?.tema_oscuro && typeof configuracion.tema_oscuro !== 'boolean') {
            errores.push('tema_oscuro debe ser un valor booleano');
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    validarActualizacionOrganizador(datos) {
        const errores = [];
        if (datos.datos_personales) {
            if (datos.datos_personales.correo && !UsuarioValidator_1.default.validarEmail(datos.datos_personales.correo)) {
                errores.push('El formato del correo no es válido');
            }
            if (datos.datos_personales.contraseña && datos.datos_personales.contraseña.length < 8) {
                errores.push('La contraseña debe tener al menos 8 caracteres');
            }
            if (datos.datos_personales.sexo && !['H', 'M'].includes(datos.datos_personales.sexo)) {
                errores.push('El sexo debe ser H (Hombre) o M (Mujer)');
            }
            if (datos.datos_personales.fecha_nacimiento) {
                const fecha = new Date(datos.datos_personales.fecha_nacimiento);
                if (isNaN(fecha.getTime())) {
                    errores.push('El formato de fecha_nacimiento no es válido');
                }
            }
            if (datos.datos_personales.lugar_residencia) {
                const validacionResidencia = this.validarLugarResidenciaActualizacion(datos.datos_personales.lugar_residencia);
                if (!validacionResidencia.valido && validacionResidencia.errores) {
                    errores.push(...validacionResidencia.errores);
                }
            }
        }
        if (datos.datos_organizacion) {
            const validacionOrganizacion = this.validarDatosOrganizacion(datos.datos_organizacion);
            if (!validacionOrganizacion.valido && validacionOrganizacion.errores) {
                errores.push(...validacionOrganizacion.errores);
            }
        }
        if (datos.contacto) {
            const validacionContacto = this.validarContactoOrganizador(datos.contacto);
            if (!validacionContacto.valido && validacionContacto.errores) {
                errores.push(...validacionContacto.errores);
            }
        }
        if (datos.configuracion) {
            const validacionConfiguracion = this.validarConfiguracion(datos.configuracion);
            if (!validacionConfiguracion.valido && validacionConfiguracion.errores) {
                errores.push(...validacionConfiguracion.errores);
            }
        }
        if (datos.estado && !['activo', 'inactivo', 'suspendido'].includes(datos.estado)) {
            errores.push('El estado debe ser: activo, inactivo o suspendido');
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    obtenerPrimeraLetra(texto) {
        texto = texto.toUpperCase().trim();
        texto = texto.replace(/Ñ/g, 'X');
        texto = texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return texto.charAt(0);
    }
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
    validarTelefono(telefono) {
        const telefonoRegex = /^[0-9]{10}$/;
        return telefonoRegex.test(telefono.replace(/\D/g, ''));
    }
}
exports.OrganizadorValidator = OrganizadorValidator;
exports.default = new OrganizadorValidator();
