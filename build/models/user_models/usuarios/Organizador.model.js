"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Organizador = void 0;
const UsuarioBase_model_1 = require("../UsuarioBase.model");
class Organizador extends UsuarioBase_model_1.UsuarioBase {
    constructor(datos) {
        super(datos);
        console.log('🔍 ORGANIZADOR CONSTRUCTOR - datos completos:', JSON.stringify(datos, null, 2));
        console.log('🔍 ORGANIZADOR CONSTRUCTOR - datos.datos_especificos:', datos.datos_especificos);
        const dE = datos.datos_especificos || {};
        this.datos_organizacion = dE.datos_organizacion;
        console.log('🔍 ORGANIZADOR CONSTRUCTOR - this.datos_organizacion:', this.datos_organizacion);
    }
    getDatosEspecificos() {
        console.log('🔍 ORGANIZADOR getDatosEspecificos() - devolviendo:', {
            clave_organizacion: this.clave_organizacion,
            datos_organizacion: this.datos_organizacion
        });
        return {
            clave_organizacion: this.clave_organizacion,
            datos_organizacion: this.datos_organizacion,
        };
    }
}
exports.Organizador = Organizador;
