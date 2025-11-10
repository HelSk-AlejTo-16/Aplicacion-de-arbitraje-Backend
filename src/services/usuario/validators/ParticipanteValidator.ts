// services/usuario/validators/ParticipanteValidator.ts
import { ValidacionResult } from '../types/UsuarioTypes';

export class ParticipanteValidator {
  validarDatosParticipante(datos: any): ValidacionResult {
    const errores: string[] = [];
    const { documentos, datos_tutor, categoria } = datos;

    if (!documentos?.acta_nacimiento) {
      errores.push('El acta de nacimiento es requerida');
    }

    if (!datos_tutor?.nombre_completo) {
      errores.push('El nombre del tutor es requerido');
    }

    if (!datos_tutor?.telefono) {
      errores.push('El teléfono del tutor es requerido');
    }

    if (!categoria?.id_categoria) {
      errores.push('La categoría es requerida');
    }

    return {
      valido: errores.length === 0,
      errores: errores.length > 0 ? errores : undefined
    };
  }
}

export default new ParticipanteValidator();