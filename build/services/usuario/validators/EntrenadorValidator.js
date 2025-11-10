"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.EntrenadorValidator = void 0;
class EntrenadorValidator {
    validarDatosEntrenador(datos) {
        const errores = [];
        const { certificaciones } = datos;
        if (!certificaciones?.numero_licencia) {
            errores.push('El número de licencia es requerido');
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
}
exports.EntrenadorValidator = EntrenadorValidator;
exports.default = new EntrenadorValidator();
