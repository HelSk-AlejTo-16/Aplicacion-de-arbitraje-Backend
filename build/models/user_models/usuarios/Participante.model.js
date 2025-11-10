"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Participante = void 0;
// models/usuarios/Participante.ts
const UsuarioBase_model_1 = require("../UsuarioBase.model");
class Participante extends UsuarioBase_model_1.UsuarioBase {
    constructor(datos) {
        super(datos);
        this.id_organizador = datos.id_organizador;
        this.documentos = {
            permiso_tutor: datos.documentos?.permiso_tutor || '',
            ine_tutor: datos.documentos?.ine_tutor || '',
            acta_nacimiento: datos.documentos?.acta_nacimiento || ''
        };
        this.datos_tutor = {
            nombre_completo: datos.datos_tutor?.nombre_completo || '',
            telefono: datos.datos_tutor?.telefono || '',
            correo: datos.datos_tutor?.correo || '',
            parentesco: datos.datos_tutor?.parentesco || ''
        };
        this.categoria = {
            id_categoria: datos.categoria?.id_categoria,
            nombre_categoria: datos.categoria?.nombre_categoria || '',
            año_nacimiento_minimo: datos.categoria?.año_nacimiento_minimo || 0,
            año_nacimiento_maximo: datos.categoria?.año_nacimiento_maximo || 0
        };
        this.equipos = datos.equipos || [];
        this.estadisticas_generales = datos.estadisticas_generales || this.getEstadisticasDefault();
        this.estadisticas_por_equipo = datos.estadisticas_por_equipo || [];
        this.historial_numeros = datos.historial_numeros || [];
        this.estado = datos.estado || 'activo';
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
            id_organizador: this.id_organizador,
            documentos: this.documentos,
            datos_tutor: this.datos_tutor,
            categoria: this.categoria,
            equipos: this.equipos,
            estadisticas_generales: this.estadisticas_generales,
            estadisticas_por_equipo: this.estadisticas_por_equipo,
            historial_numeros: this.historial_numeros,
            estado: this.estado
        };
    }
}
exports.Participante = Participante;
