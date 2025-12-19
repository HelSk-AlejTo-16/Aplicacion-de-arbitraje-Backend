"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Participante = void 0;
const UsuarioBase_model_1 = require("../UsuarioBase.model");
class Participante extends UsuarioBase_model_1.UsuarioBase {
    constructor(datos) {
        super(datos);
        this.id_organizador = datos.id_organizador;
        /**
         * 🔹 Compatibilidad:
         * Puede venir directo o dentro de datos_especificos
         */
        const docs = datos.datos_especificos?.documentos || datos.documentos || {};
        this.documentos = {
            permiso_tutor: docs.permiso_tutor || '',
            ine_tutor: docs.ine_tutor || '',
            acta_nacimiento: docs.acta_nacimiento || '',
            boleta_calificacion: docs.boleta_calificacion || '',
            RUA: docs.RUA || ''
        };
        const tutor = datos.datos_especificos?.datos_tutor || datos.datos_tutor || {};
        this.datos_tutor = {
            nombre_completo: tutor.nombre_completo || '',
            telefono: tutor.telefono || '',
            correo: tutor.correo || '',
            parentesco: tutor.parentesco || ''
        };
        const cat = datos.datos_especificos?.categoria || datos.categoria || {};
        this.categoria = {
            id_categoria: cat.id_categoria,
            nombre_categoria: cat.nombre_categoria || ''
        };
        this.estado = datos.estado || 'activo';
    }
    /**
     * 🔹 Solo datos propios del participante
     */
    getDatosEspecificos() {
        return {
            id_organizador: this.id_organizador,
            documentos: this.documentos,
            datos_tutor: this.datos_tutor,
            categoria: this.categoria,
            estado: this.estado
        };
    }
}
exports.Participante = Participante;
