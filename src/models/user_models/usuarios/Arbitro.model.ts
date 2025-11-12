// models/usuarios/Arbitro.ts
import { UsuarioBase } from '../UsuarioBase.model';

export class Arbitro extends UsuarioBase {
  
  

  estadisticas: {
    partidos_arbitrados: number;
    valoracion_promedio: number;
    años_experiencia: number;
  };
  disponible: boolean;
  numero_licencia: string;
  documento_arbitro?: string;
  

  constructor(datos: any) {
    super(datos);
    this.numero_licencia = datos.numero_licencia;
   
    this.estadisticas = datos.estadisticas || this.getEstadisticasDefault();
    this.disponible = datos.disponible !== undefined ? datos.disponible : true;
   this.numero_licencia = datos.numero_licencia !==   undefined ? datos.numero_licencia : '';
   this.documento_arbitro = 
        datos.documento_arbitro || 
        datos.datos_especificos?.documento_arbitro || 
        datos.datos_personales?.documento_arbitro || 
        '';
  }

  private getEstadisticasDefault() {
    return {
      partidos_arbitrados: 0,
      valoracion_promedio: 0,
      años_experiencia: 0
    };
  }

  getDatosEspecificos() {
    return {
      numero_licencia: this.numero_licencia,
      documento_arbitro: this.documento_arbitro,
      estadisticas: this.estadisticas,
      disponible: this.disponible
    };
  }
}