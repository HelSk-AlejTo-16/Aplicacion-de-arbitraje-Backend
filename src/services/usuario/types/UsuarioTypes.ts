// services/usuario/types/UsuarioTypes.ts
export type TipoUsuario = 'organizador' | 'participante' | 'entrenador' | 'arbitro' | 'observador';

export interface CrearUsuarioInput {
  tipo: TipoUsuario;
  datos: any;
}

export interface ValidacionResult {
  valido: boolean;
  errores?: string[];
  data?: any;
}

export interface IdentificadorGenerator {
  generar(tipo: TipoUsuario, datos: any): Promise<string>;
}