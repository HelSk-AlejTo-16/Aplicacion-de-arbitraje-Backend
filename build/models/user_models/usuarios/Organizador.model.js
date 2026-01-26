"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Organizador = void 0;
const UsuarioBase_model_1 = require("../UsuarioBase.model");
class Organizador extends UsuarioBase_model_1.UsuarioBase {
    constructor(datos) {
        super(datos);
        const dE = datos.datos_especificos || {};
        this.datos_organizacion = dE.datos_organizacion;
    }
    getDatosEspecificos() {
        return {
            clave_organizacion: this.clave_organizacion,
            datos_organizacion: this.datos_organizacion,
        };
    }
}
exports.Organizador = Organizador;
