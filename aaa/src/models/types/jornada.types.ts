// types/calendar.types.ts (ACTUALIZADO)
import mongoose, { Types } from 'mongoose';
import { IPartido } from '../BD/Partido';

// ------------------------------------------------------------
// Interfaces principales
// ------------------------------------------------------------

// NUEVO: Partidos por categoría
export interface IPartidosPorCategoria {
  id_categoria: string;
  partidos: IPartido[];
  equipos_participantes?: string[];
  total_partidos?: number;
}

// ACTUALIZADO: Jornada con soporte para múltiples categorías
export interface IJornadaGenerada {
  numero_jornada: number;
  nombre_jornada: string;
  fechas: {
    inicio: Date;
    termino: Date;
  };
  // NUEVO: Partidos organizados por categoría
  categorias: IPartidosPorCategoria[];
  estado: 'programada' | 'en_curso' | 'finalizada' | 'cancelada';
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
