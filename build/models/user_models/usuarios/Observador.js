"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Observador = void 0;
// models/Observador.ts
const UsuarioBase_model_1 = require("../UsuarioBase.model");
class Observador extends UsuarioBase_model_1.UsuarioBase {
    constructor(datos) {
        super(datos);
    }
    getDatosEspecificos() {
        return {};
    }
}
exports.Observador = Observador;
