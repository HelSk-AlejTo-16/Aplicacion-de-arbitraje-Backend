"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Arbitro = void 0;
// models/usuarios/Arbitro.ts
const UsuarioBase_model_1 = require("../UsuarioBase.model");
class Arbitro extends UsuarioBase_model_1.UsuarioBase {
    constructor(datos) {
        super(datos);
        this.numero_licencia = datos.numero_licencia;
        this.estadisticas = datos.estadisticas || this.getEstadisticasDefault();
        this.disponible = datos.disponible !== undefined ? datos.disponible : true;
        this.numero_licencia = datos.numero_licencia !== undefined ? datos.numero_licencia : '';
        this.documento_arbitro =
            datos.documento_arbitro ||
                datos.datos_especificos?.documento_arbitro ||
                datos.datos_personales?.documento_arbitro ||
                '';
    }
    getEstadisticasDefault() {
        return {
            partidos_arbitrados: 0,
            valoracion_promedio: 0,
            años_experiencia: 0
        };
    }
    getDatosEspecificos() {
        return {
            numero_licencia: this.numero_licencia,
            documento_arbitro: this.documento_arbitro,
            estadisticas: this.estadisticas,
            disponible: this.disponible
        };
    }
}
exports.Arbitro = Arbitro;
