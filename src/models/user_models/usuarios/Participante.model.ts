// models/usuarios/Participante.ts
import { UsuarioBase } from '../UsuarioBase.model';
import { Types } from 'mongoose';

export class Participante extends UsuarioBase {
  id_organizador: Types.ObjectId;
  
  // Solo referencia básica al equipo actual
  equipo_actual: {
    id_equipo: Types.ObjectId | null;
    nombre_equipo: string | null;
    estado: 'activo' | 'inactivo' | null;
  } | null;

  // Documentos básicos
  documentos?: {
    permiso_tutor?: string;
    ine_tutor?: string;
    acta_nacimiento?: string;
    boleta_calificacion?: string;
    RUA?: string;             
  };

  //*// Datos del tutor
  /* 
  datos_tutor: {
    nombre_completo: string;
    telefono: string;
    correo: string;
    parentesco: string;
  };
*/
  // Categoría básica
  categoria: {
    id_categoria: Types.ObjectId;
    nombre_categoria: string;
  };

  // Estadísticas generales (solo acumuladas)
  estadisticas_generales: {
    total_partidos_jugados: number;
    total_goles: number;
    total_asistencias: number;
    total_faltas: number;
    total_tarjetas_amarillas: number;
    total_tarjetas_rojas: number;
    minutos_jugados: number;
  };

  // Solo estado básico
  estado: 'activo' | 'inactivo' | 'suspendido';

  constructor(datos: any) {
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
      id_categoria: cat.id_categoria || new Types.ObjectId(),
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
