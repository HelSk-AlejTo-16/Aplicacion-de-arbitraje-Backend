// models/types/ActaPartidoPDF.ts

export interface JugadorPDF {
  numero: number;
  nombre: string;
  posicion: string;
  capitan: boolean;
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

export interface GolDetalladoPDF {
  minuto: number;
  jugador_nombre: string;
  jugador_numero: number;
  equipo: 'local' | 'visitante';
  tipo_gol?: string;
}

export interface ActaPartidoPDF {
  // Código único del partido → se muestra como "N° Acta" en el encabezado
  codigo_unico: string;

  liga_nombre: string;
  jornada_numero: number;
  temporada: string;
  categoria: string;
  
  fecha: Date;
  hora_inicio_programada: string;
  hora_inicio_real: string;
  hora_termino_real: string;
  
  estadio_nombre: string;
  ciudad: string;
  estado: string;
  
  equipo_local: {
    nombre: string;
    alineacion_titular: JugadorPDF[];
    suplentes: JugadorPDF[];
    cuerpo_tecnico: {
      dt_nombre: string;
      dt_cargo: string;
      auxiliares: any[];
    };
  };
  
  equipo_visitante: {
    nombre: string;
    alineacion_titular: JugadorPDF[];
    suplentes: JugadorPDF[];
    cuerpo_tecnico: {
      dt_nombre: string;
      dt_cargo: string;
      auxiliares: any[];
    };
  };
  
  goles_local: number;
  goles_visitante: number;
  
  goles_detalle: GolDetalladoPDF[];
  
  cambios_local: CambioPDF[];
  cambios_visitante: CambioPDF[];
  
  tarjetas_local: TarjetaPDF[];
  tarjetas_visitante: TarjetaPDF[];
  
  arbitro_principal: string;
  arbitro_asistente_1?: string;
  arbitro_asistente_2?: string;
  cuarto_arbitro?: string;
  
  incidentes?: string[];
  
  estado_terreno?: string;
  estado_instalaciones?: string;
  conducta_publico?: string;
  
  condiciones_climaticas?: {
    clima?: string;
    temperatura?: number;
  };
  
  observaciones_arbitro?: string;
  asistencia_aproximada?: number;
}