// factories/UsuarioFactory.ts
import { IUsuario } from '../../models/BD/Usuario.model';
import { Organizador } from '../../models/user_models/usuarios/Organizador.model';
import { Participante } from '../../models/user_models/usuarios/Participante.model';
import { Entrenador } from '../../models/user_models/usuarios/Entrenador.model';
import { Arbitro } from '../../models/user_models/usuarios/Arbitro.model';
import { Observador } from '../../models/user_models/usuarios/Observador';

export class UsuarioFactory {
  static crearUsuario(tipo: string, datos: any): Partial<IUsuario> {
    let usuario: any;

    switch (tipo) {
      case 'organizador':
        usuario = new Organizador(datos);
        break;
      case 'participante':
        usuario = new Participante(datos);
        break;
      case 'entrenador':
        usuario = new Entrenador(datos);
        break;
      case 'arbitro':
        usuario = new Arbitro(datos);
        break;
      case 'observador':
        usuario = new Observador(datos);
        break;
      default:
        throw new Error(`Tipo de usuario no válido: ${tipo}`);
    }

    return {
      id: usuario._id, //
      tipo: usuario.tipo,
      clave_organizacion: usuario.clave_organizacion,
      id_usuario: usuario.id_usuario,
      datos_personales: usuario.datos_personales,
      datos_especificos: usuario.getDatosEspecificos(),
      estado: usuario.estado,
      fecha_creacion: usuario.fecha_creacion,
      fecha_actualizacion: usuario.fecha_actualizacion
    };
  }

  // Métodos específicos para mejor semántica
  static crearOrganizador(datos: any): Partial<IUsuario> {
    return this.crearUsuario('organizador', datos);
  }

  static crearParticipante(datos: any): Partial<IUsuario> {
    return this.crearUsuario('participante', datos);
  }

  static crearEntrenador(datos: any): Partial<IUsuario> {
    return this.crearUsuario('entrenador', datos);
  }

  static crearArbitro(datos: any): Partial<IUsuario> {
    return this.crearUsuario('arbitro', datos);
  }

    static crearObservador(datos: any): Partial<IUsuario> {
    return this.crearUsuario('observador', datos);
  }
}