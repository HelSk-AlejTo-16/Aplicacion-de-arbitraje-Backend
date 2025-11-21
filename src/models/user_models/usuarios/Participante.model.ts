// models/usuarios/Participante.ts
import { UsuarioBase } from '../UsuarioBase.model';
import { Types } from 'mongoose';

// Interfaces específicas (idénticas al modelo Mongoose)
export interface IEquipoParticipante {
  id_equipo: Types.ObjectId;
  nombre_equipo: string;
  fecha_inscripcion: Date;
  fecha_baja?: Date;
  estado: 'activo' | 'inactivo' | 'suspendido';
  configuracion_equipo: {
    posicion_principal: string;
    posiciones_secundarias: string[];
    numero_camiseta: number;
    pie_dominante: 'derecho' | 'izquierdo' | 'ambidiestro';
  };
  restricciones_equipo: {
    puede_jugar: boolean;
    partidos_suspendidos: number;
    motivo_suspension?: string;
    fecha_fin_suspension?: Date;
  };
}

export interface IEstadisticasEquipo {
  id_equipo: Types.ObjectId;
  partidos_jugados: number;
  goles: number;
  asistencias: number;
  faltas: number;
  tarjetas_amarillas: number;
  tarjetas_rojas: number;
  minutos_jugados: number;
}

export interface IHistorialNumero {
  id_equipo: Types.ObjectId;
  numeros: {
    numero: number;
    temporada: string;
    fecha_asignacion: Date;
    fecha_cambio?: Date;
    activo: boolean;
  }[];
}

export class Participante extends UsuarioBase {
  id_organizador: Types.ObjectId;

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

  equipos?: IEquipoParticipante[];

  estadisticas_generales: {
    total_partidos_jugados: number;
    total_goles: number;
    total_asistencias: number;
    total_faltas: number;
    total_tarjetas_amarillas: number;
    total_tarjetas_rojas: number;
    minutos_jugados: number;
  };

  estadisticas_por_equipo: IEstadisticasEquipo[];
  historial_numeros: IHistorialNumero[];
  estado: 'activo' | 'inactivo' | 'suspendido';

  constructor(datos: any) {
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
