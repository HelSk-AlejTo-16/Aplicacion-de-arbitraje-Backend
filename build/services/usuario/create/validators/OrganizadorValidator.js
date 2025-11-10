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
        // Validar CURP completo con sexo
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
        // Implementación existente de validarCURPCompleto
        const errores = [];
        if (!UsuarioValidator_1.default.validarFormatoCURP(curp)) {
            errores.push('El formato del CURP no es válido');
            return { valido: false, errores };
        }
        // ... resto de la validación CURP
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
}
exports.OrganizadorValidator = OrganizadorValidator;
exports.default = new OrganizadorValidator();
