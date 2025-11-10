"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Organizador = void 0;
// models/usuarios/Organizador.ts
const UsuarioBase_model_1 = require("../UsuarioBase.model");
class Organizador extends UsuarioBase_model_1.UsuarioBase {
    constructor(datos) {
        super(datos);
        this.clave_organizacion = datos.clave_organizacion;
        this.datos_organizacion = datos.datos_organizacion;
        this.contacto = datos.contacto;
        this.configuracion = datos.configuracion;
        this.ine = datos.ine;
        this.fecha_eliminacion = datos.fecha_eliminacion;
    }
    getDatosEspecificos() {
        return {
            clave_organizacion: this.clave_organizacion,
            datos_organizacion: this.datos_organizacion,
            contacto: this.contacto,
            configuracion: this.configuracion,
            ine: this.ine,
            fecha_eliminacion: this.fecha_eliminacion
        };
    }
}
exports.Organizador = Organizador;
