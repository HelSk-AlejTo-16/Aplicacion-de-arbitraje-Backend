import  ClaveEntrenadorGenerator  from './ClaveEntrenadorGenerador';
// services/usuario/generators/IdentificadorGenerator.ts
import Usuario from '../../../../models/BD/Usuario.model';
import ClaveOrganizadorGenerator from './ClaveOrganizadorGenerator';
import { IdentificadorGenerator } from '../../types/UsuarioTypes';
import ClaveArbitroGenerator from './ClaveArbitroGenerador';
import ClaveObservadorGenerator from './ClaveObservadorGenerator';
import ClaveParticipanteGenerator  from './ClaveJugadorGenerador';


export class IdentificadorGeneratorService implements IdentificadorGenerator {
  async generar(tipo: string, datos: any): Promise<string> {
    switch (tipo) {
      case 'organizador':
        return await ClaveOrganizadorGenerator.generar(
          datos.datos_personales.nombre,
          datos.datos_personales.apellido_p,
          datos.datos_personales.apellido_m,
          new Date(datos.datos_personales.fecha_nacimiento)
        );

      case 'arbitro':
        return await ClaveArbitroGenerator.generarCodigoArbitro(
          datos.datos_personales.nombre,
          datos.datos_personales.apellido_p,
          datos.datos_personales.apellido_m,
          new Date(datos.datos_personales.fecha_nacimiento)
        );

      case 'entrenador':
        
        return await ClaveEntrenadorGenerator.generarCodigoEntrenador(
          datos.datos_personales.nombre,
          datos.datos_personales.apellido_p,
          datos.datos_personales.apellido_m,
          new Date(datos.datos_personales.fecha_nacimiento)

        );

      case 'participante':
        return await ClaveParticipanteGenerator.generarClaveParticipante(
           datos.datos_personales.nombre,
          datos.datos_personales.apellido_p,
          datos.datos_personales.apellido_m,
          new Date(datos.datos_personales.fecha_nacimiento)
        );

      case 'observador':
        return await ClaveObservadorGenerator.generarCodigoObservador(
          datos.datos_personales.nombre,
          datos.datos_personales.apellido_p,
          datos.datos_personales.apellido_m,
          new Date(datos.datos_personales.fecha_nacimiento)
        );

      default:
        throw new Error(`Tipo de usuario no soportado: ${tipo}`);
    }
  }
  //Y esto
  private async generarClaveParticipante(): Promise<string> {
    const ultimoParticipante = await Usuario.findOne({
      tipo: 'participante'
    }).sort({ 'datos_especificos.clave_participante': -1 });

    let contador = 1;
    if (ultimoParticipante?.datos_especificos?.clave_participante) {
      const match = ultimoParticipante.datos_especificos.clave_participante.match(/PART(\d+)/);
      if (match) {
        contador = parseInt(match[1]) + 1;
      }
    }

    return `PART${contador.toString().padStart(6, '0')}`;
  }

  //Corregir esto.
  private async generarClaveEntrenador(): Promise<string> {
    const ultimoEntrenador = await Usuario.findOne({
      tipo: 'entrenador'
    }).sort({ 'datos_especificos.clave_entrenador': -1 });

    let contador = 1;
    if (ultimoEntrenador?.datos_especificos?.clave_entrenador) {
      const match = ultimoEntrenador.datos_especificos.clave_entrenador.match(/ENTR(\d+)/);
      if (match) {
        contador = parseInt(match[1]) + 1;
      }
    }

    return `ENTR${contador.toString().padStart(6, '0')}`;
  }

}

export default new IdentificadorGeneratorService();