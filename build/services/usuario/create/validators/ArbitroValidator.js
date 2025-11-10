"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ArbitroValidator = void 0;
class ArbitroValidator {
    validarDatosArbitro(datos) {
        const errores = [];
        if (!datos.numero_licencia) {
            errores.push('El número de licencia es requerido');
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
}
exports.ArbitroValidator = ArbitroValidator;
exports.default = new ArbitroValidator();
