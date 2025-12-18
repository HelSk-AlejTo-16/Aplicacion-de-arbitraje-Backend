"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Participante = void 0;
// models/usuarios/Participante.ts
const UsuarioBase_model_1 = require("../UsuarioBase.model");
class Participante extends UsuarioBase_model_1.UsuarioBase {
    constructor(datos) {
        super(datos);
        this.id_organizador = datos.id_organizador;
        this.equipo_actual = datos.equipo_actual ? datos.equipo_actual : null;
        // 🎯 CAMBIO: Buscar en datos_especificos O a nivel raíz
        const docs = datos.datos_especificos?.documentos || datos.documentos || {};
        this.documentos = {
            permiso_tutor: docs.permiso_tutor || '',
            boleta_calificacion: docs.boleta_calificacion || '',
            RUA: docs.RUA || '',
            ine_tutor: docs.ine_tutor || '',
            acta_nacimiento: docs.acta_nacimiento || ''
        };
        // 🎯 CAMBIO: Buscar en datos_especificos O a nivel raíz
        const tutor = datos.datos_especificos?.datos_tutor || datos.datos_tutor || {};
        this.datos_tutor = {
            nombre_completo: tutor.nombre_completo || '',
            telefono: tutor.telefono || '',
            correo: tutor.correo || '',
            parentesco: tutor.parentesco || ''
        };
        // 🎯 CAMBIO: Buscar en datos_especificos O a nivel raíz
        const cat = datos.datos_especificos?.categoria || datos.categoria || {};
        this.categoria = {
            id_categoria: cat.id_categoria,
            nombre_categoria: cat.nombre_categoria || '',
        };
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
            estadisticas_generales: this.estadisticas_generales,
            estadisticas_por_equipo: this.estadisticas_por_equipo,
            historial_numeros: this.historial_numeros,
            estado: this.estado
        };
    }
}
exports.Participante = Participante;
