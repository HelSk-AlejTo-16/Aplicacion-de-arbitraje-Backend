// services/usuario/validators/ArbitroValidator.ts
import { ValidacionResult } from '../types/UsuarioTypes';

export class ArbitroValidator {
  validarDatosArbitro(datos: any): ValidacionResult {
    const errores: string[] = [];

    if (!datos.numero_licencia) {
      errores.push('El número de licencia es requerido');
    }

    return {
      valido: errores.length === 0,
      errores: errores.length > 0 ? errores : undefined
    };
  }
}

export default new ArbitroValidator();