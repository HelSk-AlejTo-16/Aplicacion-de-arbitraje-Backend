// services/usuario/generators/IdentificadorGenerator.ts
import Usuario from '../../../../models/BD/Usuario.model';
import ClaveOrganizadorGenerator from './ClaveOrganizadorGenerator';
import { IdentificadorGenerator } from '../../types/UsuarioTypes';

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
      
      case 'participante':
        return await this.generarClaveParticipante();
      
      case 'entrenador':
        return await this.generarClaveEntrenador();
      
      case 'arbitro':
        return await this.generarClaveArbitro();
      
      default:
        throw new Error(`Tipo de usuario no soportado: ${tipo}`);
    }
  }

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

  private async generarClaveArbitro(): Promise<string> {
    const ultimoArbitro = await Usuario.findOne({
      tipo: 'arbitro'
    }).sort({ 'datos_especificos.clave_arbitro': -1 });

    let contador = 1;
    if (ultimoArbitro?.datos_especificos?.clave_arbitro) {
      const match = ultimoArbitro.datos_especificos.clave_arbitro.match(/ARB(\d+)/);
      if (match) {
        contador = parseInt(match[1]) + 1;
      }
    }

    return `ARB${contador.toString().padStart(6, '0')}`;
  }
}

export default new IdentificadorGeneratorService();