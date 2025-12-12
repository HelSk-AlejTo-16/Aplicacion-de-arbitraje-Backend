// services/usuario/validators/UsuarioValidator.ts
import { ValidacionResult } from '../types/UsuarioTypes';

export class UsuarioValidator {
  validarFormatoCURP(curp: string): boolean {
    const curpRegex = /^[A-Z]{4}\d{6}[HM][A-Z]{5}[0-9A-Z]\d$/;
    return curpRegex.test(curp);
  }

  validarEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  validarLugarResidencia(lugar_residencia: any): ValidacionResult {
    if (!lugar_residencia) {
      return { valido: true }; // No es requerido para todos
    }

    const errores: string[] = [];
    
    if (!lugar_residencia.municipio?.trim()) {
      errores.push('El municipio es obligatorio');
    }
    if (!lugar_residencia.estado?.trim()) {
      errores.push('El estado es obligatorio');
    }
    if (!lugar_residencia.pais?.trim()) {
      errores.push('El país es obligatorio');
    }
    
    return {
      valido: errores.length === 0,
      errores: errores.length > 0 ? errores : undefined
    };
  }

  validarDatosPersonales(datos_personales: any): ValidacionResult {
    const errores: string[] = [];
    const camposRequeridos = ['nombre', 'apellido_p', 'apellido_m', 'fecha_nacimiento', 'curp'];

    for (const campo of camposRequeridos) {
      if (!datos_personales[campo]) {
        errores.push(`El campo ${campo} es requerido`);
      }
    }

    if (datos_personales.curp && !this.validarFormatoCURP(datos_personales.curp)) {
      errores.push('El formato del CURP no es válido');
    }

    if (datos_personales.correo && !this.validarEmail(datos_personales.correo)) {
      errores.push('El formato del correo no es válido');
    }

    if (datos_personales.contraseña && datos_personales.contraseña.length < 8) {
      errores.push('La contraseña debe tener al menos 8 caracteres');
    }

    const validacionResidencia = this.validarLugarResidencia(datos_personales.lugar_residencia);
    if (!validacionResidencia.valido && validacionResidencia.errores) {
      errores.push(...validacionResidencia.errores);
    }

    return {
      valido: errores.length === 0,
      errores: errores.length > 0 ? errores : undefined
    };
    
  }
  
  
}

export default new UsuarioValidator();