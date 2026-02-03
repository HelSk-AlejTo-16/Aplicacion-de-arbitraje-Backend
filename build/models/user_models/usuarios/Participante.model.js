"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Participante = void 0;
// models/usuarios/Participante.ts
const UsuarioBase_model_1 = require("../UsuarioBase.model");
const mongoose_1 = require("mongoose");
class Participante extends UsuarioBase_model_1.UsuarioBase {
    constructor(datos) {
        super(datos);
        this.id_organizador = datos.id_organizador;
        // Solo referencia básica al equipo actual
        this.equipo_actual = datos.equipo_actual ? {
            id_equipo: datos.equipo_actual.id_equipo,
            nombre_equipo: datos.equipo_actual.nombre_equipo || null,
            estado: datos.equipo_actual.estado || null
        } : null;
        // Documentos
        const docs = datos.documentos || {};
        this.documentos = {
            permiso_tutor: docs.permiso_tutor || '',
            boleta_calificacion: docs.boleta_calificacion || '',
            RUA: docs.RUA || '',
            ine_tutor: docs.ine_tutor || '',
            acta_nacimiento: docs.acta_nacimiento || ''
        };
        /*
        // Datos tutor
        const tutor = datos.datos_tutor || {};
        this.datos_tutor = {
          nombre_completo: tutor.nombre_completo || '',
          telefono: tutor.telefono || '',
          correo: tutor.correo || '',
          parentesco: tutor.parentesco || ''
        };
        */
        // Categoría
        const cat = datos.categoria || {};
        this.categoria = {
            id_categoria: cat.id_categoria || new mongoose_1.Types.ObjectId(),
            nombre_categoria: cat.nombre_categoria || ''
        };
        // Estadísticas generales
        this.estadisticas_generales = datos.estadisticas_generales || {
            total_partidos_jugados: 0,
            total_goles: 0,
            total_asistencias: 0,
            total_faltas: 0,
            total_tarjetas_amarillas: 0,
            total_tarjetas_rojas: 0,
            minutos_jugados: 0
        };
        // Estado
        this.estado = datos.estado || 'activo';
    }
    getDatosEspecificos() {
        return {
            id_organizador: this.id_organizador,
            equipo_actual: this.equipo_actual,
            documentos: this.documentos,
            // datos_tutor: this.datos_tutor,
            categoria: this.categoria,
            estadisticas_generales: this.estadisticas_generales,
            estado: this.estado
        };
    }
}
exports.Participante = Participante;
