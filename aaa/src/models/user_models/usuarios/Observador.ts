// models/Observador.ts
import { UsuarioBase } from '../UsuarioBase.model';

export class Observador extends UsuarioBase {
  
  constructor(datos: any) {
    super(datos);
  }

  getDatosEspecificos(): any {
    return {};
  }
}