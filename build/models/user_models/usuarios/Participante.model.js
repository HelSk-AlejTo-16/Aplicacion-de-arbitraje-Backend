"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Participante = void 0;
// models/usuarios/Participante.ts
const UsuarioBase_model_1 = require("../UsuarioBase.model");
class Participante extends UsuarioBase_model_1.UsuarioBase {
    constructor(datos) {
        super(datos);
        this.documentos = datos.documentos;
        this.datos_tutor = datos.datos_tutor;
        this.categoria = datos.categoria;
        this.equipos = datos.equipos || [];
        this.estadisticas_generales = datos.estadisticas_generales || this.getEstadisticasDefault();
        this.estadisticas_por_equipo = datos.estadisticas_por_equipo || [];
        this.historial_numeros = datos.historial_numeros || [];
    }
    getEstadisticasDefault() {
        return {
            total_partidos_jugados: 0,
            total_goles: 0,
            total_asistencias: 0,
            total_faltas: 0,
            total_tarjetas_amarillas: 0,
            total_tarjetas_rojas: 0,
            minutos_jugados: 0
        };
    }
    getDatosEspecificos() {
        return {
            documentos: this.documentos,
            datos_tutor: this.datos_tutor,
            categoria: this.categoria,
            equipos: this.equipos,
            estadisticas_generales: this.estadisticas_generales,
            estadisticas_por_equipo: this.estadisticas_por_equipo,
            historial_numeros: this.historial_numeros
        };
    }
}
exports.Participante = Participante;
