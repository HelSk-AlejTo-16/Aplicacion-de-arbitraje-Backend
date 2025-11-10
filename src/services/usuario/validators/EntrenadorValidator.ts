// services/usuario/validators/EntrenadorValidator.ts
import { ValidacionResult } from '../types/UsuarioTypes';

export class EntrenadorValidator {
  validarDatosEntrenador(datos: any): ValidacionResult {
    const errores: string[] = [];
    const { certificaciones } = datos;

    if (!certificaciones?.numero_licencia) {
      errores.push('El número de licencia es requerido');
    }

    return {
      valido: errores.length === 0,
      errores: errores.length > 0 ? errores : undefined
    };
  }
}

export default new EntrenadorValidator();