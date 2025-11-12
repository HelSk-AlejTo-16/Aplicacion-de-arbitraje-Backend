"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Entrenador = void 0;
// models/usuarios/Entrenador.ts
const UsuarioBase_model_1 = require("../UsuarioBase.model");
class Entrenador extends UsuarioBase_model_1.UsuarioBase {
    constructor(datos) {
        super(datos);
        this.certificaciones = datos.certificaciones;
        this.equipos_asignados = datos.equipos_asignados || [];
    }
    getDatosEspecificos() {
        return {
            certificaciones: this.certificaciones,
            equipos_asignados: this.equipos_asignados,
        };
    }
}
exports.Entrenador = Entrenador;
