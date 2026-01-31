// models/usuarios/Entrenador.ts
import { UsuarioBase } from '../UsuarioBase.model';
import { Types } from 'mongoose';

export class Entrenador extends UsuarioBase {
  certificaciones: {
    numero_licencia: string;
    documento_certificacion?: string;
    nivel: string;
    especialidad: string;
    //Conducta entrenador.
  };
  equipos_asignados: Types.ObjectId[];

  constructor(datos: any) {
    super(datos);
    this.certificaciones = datos.certificaciones;
   this.equipos_asignados = datos.equipos_asignados || [];
  }

  getDatosEspecificos() {
    return {
      certificaciones: this.certificaciones,
      equipos_asignados: this.equipos_asignados,
    };
  }
}