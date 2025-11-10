// models/usuarios/Participante.ts
import { UsuarioBase } from '../UsuarioBase.model';
import { Types } from 'mongoose';

export class Participante extends UsuarioBase {
  documentos: {
    permiso_tutor: string;
    ine_tutor: string;
    acta_nacimiento: string;
  };
  datos_tutor: {
    nombre_completo: string;
    telefono: string;
    correo: string;
    parentesco: string;
  };
  categoria: {
    id_categoria: Types.ObjectId;
    nombre_categoria: string;
    año_nacimiento_minimo: number;
    año_nacimiento_maximo: number;
  };
  equipos: any[];
  estadisticas_generales: any;
  estadisticas_por_equipo: any[];
  historial_numeros: any[];

  constructor(datos: any) {
    super(datos);
    this.documentos = datos.documentos;
    this.datos_tutor = datos.datos_tutor;
    this.categoria = datos.categoria;
    this.equipos = datos.equipos || [];
    this.estadisticas_generales = datos.estadisticas_generales || this.getEstadisticasDefault();
    this.estadisticas_por_equipo = datos.estadisticas_por_equipo || [];
    this.historial_numeros = datos.historial_numeros || [];
  }

  private getEstadisticasDefault() {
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