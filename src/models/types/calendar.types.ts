// types/calendar.types.ts (ACTUALIZADO)
import mongoose, { Types } from 'mongoose';

// ------------------------------------------------------------
// Interfaces principales
// ------------------------------------------------------------

export interface IHorarioDisponible {
  fecha: Date;
  hora_inicio: string;
  hora_fin: string;
  id_cancha: Types.ObjectId;
  complejo_nombre: string;
  turno_original: string;
}

export interface IGeneracionPartidosConfig {
  id_liga: string;
  tipo_calendario: 'liga' | 'torneo' | 'campeonato' | 'copa';
  
  // Configuración de jornadas
  configuracion_jornadas: {
    duracion_jornada_dias: number;
    dias_semana_jornada: string[];
    max_partidos_diarios_equipo: number;
    tiempo_minimo_entre_partidos_horas: number;
  };
  
  // Configuración de partidos individuales
  configuracion_partidos: {
    duracion_partido_minutos: number;
    tiempo_entre_partidos_minutos: number;
    incluir_tiempo_extra: boolean;
    minutos_tiempo_extra?: number;
    minutos_descanso_mitad?: number;
  };
  
  // Configuración de árbitros
  configuracion_arbitraje: {
    mismo_complejo_arbitro: boolean;
    max_partidos_diarios_arbitro: number;
    tiempo_descanso_arbitro_minutos: number;
    permitir_arbitro_local: boolean;
  };
  
  // Período de la competencia
  periodo_competencia: {
    fecha_inicio: Date;
    fecha_fin: Date;
    excluir_festivos: boolean;
    dias_festivos?: Date[];
  };
  
  // Configuración específica por tipo de competencia
  configuracion_competencia: {
    // Para liga
    formato_liga?: 'todos_contra_todos' | 'ida' | 'ida_vuelta';
    puntos_por_victoria?: number;
    puntos_por_empate?: number;
    puntos_por_derrota?: number;
    
    // Para torneo/copa
    tipo_torneo?: 'eliminatorio' | 'grupos_y_eliminatorio';
    equipos_por_grupo?: number;
    clasificados_por_grupo?: number;
  };
  
  // Restricciones adicionales
  restricciones: {
    evitar_localias_consecutivas: boolean;
    max_partidos_consecutivos_local: number;
    max_partidos_consecutivos_visitante: number;
    balancear_canchas: boolean;
    priorizar_horarios?: string[];
  };
}

// NUEVO: Partidos por categoría
export interface IPartidosPorCategoria {
  id_categoria: string;
  partidos: IPartidoGenerado[];
  equipos_participantes: string[];
  total_partidos: number;
}

// ACTUALIZADO: Jornada con soporte para múltiples categorías
export interface IJornadaGenerada {
  id?: string;
  numero_jornada: number;
  nombre_jornada: string;
  fechas: {
    inicio: Date;
    termino: Date;
    dias: Date[];
  };
  // NUEVO: Partidos organizados por categoría
  categorias: IPartidosPorCategoria[];
  estado: 'programada' | 'en_curso' | 'finalizada' | 'cancelada';
  metadata: {
    total_dias: number;
    total_partidos: number;
    total_categorias: number;
    equipos_con_partido: string[];
    canchas_utilizadas: string[];
    arbitros_utilizados: string[];
  };
}

export interface IPartidoGenerado {
  id_jornada?: string;
  id_temporal: string;
  equipo_local: string;
  equipo_visitante: string;
  // categoria: string; // Nombre de la categoría
  id_categoria?: string; // ID de la categoría
  fecha_programada: Date;
  dia_jornada?: number;
  hora_inicio: string;
  hora_fin: string;
  id_cancha: Types.ObjectId;
  arbitro_principal: string;
  orden_dia?: number;
  turno: 'mañana' | 'tarde' | 'noche';
  restricciones_cumplidas?: {
    equipo_descanso_previo: boolean;
    arbitro_disponible: boolean;
    cancha_disponible: boolean;
    equipo_no_juega_doble: boolean;
    categoria_valida: boolean;
    horario_permitido: boolean;
  };
}

export interface IEquipoDisponibilidad {
  equipo_id: string;
  categoria: string; // NUEVO: categoría del equipo
  ultimo_partido: Date | null;
  partidos_jugados: number;
  partidos_local: number;
  partidos_visitante: number;
  dias_descanso: number;
  jugadores_disponibles: number;
}

export interface IArbitroDisponibilidad {
  arbitro_id: string;
  partidos_asignados: number;
  ultimo_partido: {
    fecha: Date;
    hora_fin: string;
    complejo: string;
  } | null;
  complejo_asignado: string | null;
  disponibilidad_diaria: number;
}

export interface IValidacionResult {
  esValido: boolean;
  errores: string[];
  advertencias: string[];
  datos_estimados: {
    jornadas_posibles: number;
    partidos_por_jornada: number;
    partidos_por_categoria: Map<string, number>; // NUEVO
    duracion_total_dias: number;
    recursos_necesarios: {
      canchas_minimas: number;
      arbitros_minimos: number;
      horarios_minimos: number;
    };
  };
}

// ------------------------------------------------------------
// Tipos para respuestas del servicio
// ------------------------------------------------------------

export interface IRespuestaGeneracion {
  success: boolean;
  jornadas_generadas: IJornadaGenerada[];
  metadata: {
    total_jornadas: number;
    total_partidos: number;
    partidos_por_categoria: Map<string, number>; // NUEVO
    periodo_cubierto: {
      inicio: Date;
      fin: Date;
    };
  };
  restricciones_aplicadas: string[];
}

export interface IRespuestaGuardado {
  success: boolean;
  datos_guardados: {
    jornadas: number;
    partidos: number;
    ids_jornadas: string[];
    ids_partidos: string[];
  };
  errores: Array<{
    tipo: string;
    mensaje: string;
    datos: any;
  }>;
}