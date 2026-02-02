// types/ActaPartidoPDF.ts

export interface JugadorPDF {
  numero: number;
  nombre: string;
  posicion: string;
  capitan?: boolean;
  goles?: number;
  minuto_gol?: number;
}

export interface CambioPDF {
  minuto: number;
  sale_numero: number;
  sale_nombre: string;
  entra_numero: number;
  entra_nombre: string;
}

export interface TarjetaPDF {
  minuto: number;
  numero: number;
  nombre: string;
  tipo: 'amarilla' | 'roja';
  motivo: string;
}

export interface CuerpoTecnicoPDF {
  dt_nombre?: string;
  dt_cargo?: string;
  auxiliares?: Array<{
    nombre: string;
    cargo: string;
  }>;
}

export interface ActaPartidoPDF {
  // Información del torneo
  liga_nombre: string;
  jornada_numero: number;
  temporada: string;
  categoria: string;
  
  // Fecha y lugar
  fecha: Date;
  hora_inicio_programada: string;
  hora_inicio_real: string;
  hora_termino_real: string;
  
  // Cancha
  estadio_nombre: string;
  ciudad: string;
  estado: string;
  
  // Equipos
  equipo_local: {
    nombre: string;
    alineacion_titular: JugadorPDF[];
    suplentes: JugadorPDF[];
    cuerpo_tecnico: CuerpoTecnicoPDF;
  };
  
  equipo_visitante: {
    nombre: string;
    alineacion_titular: JugadorPDF[];
    suplentes: JugadorPDF[];
    cuerpo_tecnico: CuerpoTecnicoPDF;
  };
  
  // Resultado
  goles_local: number;
  goles_visitante: number;
  
  // Cambios
  cambios_local: CambioPDF[];
  cambios_visitante: CambioPDF[];
  
  // Tarjetas
  tarjetas_local: TarjetaPDF[];
  tarjetas_visitante: TarjetaPDF[];
  
  // Arbitraje
  arbitro_principal: string;
  arbitro_asistente_1?: string;
  arbitro_asistente_2?: string;
  cuarto_arbitro?: string;
  
  // Incidentes
  incidentes?: string[];
  
  // Condiciones
  estado_terreno?: 'Bueno' | 'Regular' | 'Malo';
  estado_instalaciones?: 'Buena' | 'Regular' | 'Mala';
  conducta_publico?: 'Buena' | 'Regular' | 'Grosera';
  condiciones_climaticas?: {
    temperatura?: number;
    clima?: string;
  };
  
  // Asistencia
  asistencia_aproximada?: number;
  
  // Información adicional
  observaciones_arbitro?: string;
}