"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ParticipanteValidator = void 0;
class ParticipanteValidator {
    validarDatosParticipante(datos) {
        const errores = [];
        const { documentos, datos_tutor, categoria } = datos;
        if (!documentos?.acta_nacimiento) {
            errores.push('El acta de nacimiento es requerida');
        }
        if (!datos_tutor?.nombre_completo) {
            errores.push('El nombre del tutor es requerido');
        }
        if (!datos_tutor?.telefono) {
            errores.push('El teléfono del tutor es requerido');
        }
        if (!categoria?.id_categoria) {
            errores.push('La categoría es requerida');
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
}
exports.ParticipanteValidator = ParticipanteValidator;
exports.default = new ParticipanteValidator();
