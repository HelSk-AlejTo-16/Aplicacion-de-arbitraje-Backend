import Equipo, { IEquipo } from "../../../models/BD/Equipo";
import ClaveEquipoGenerador from "./generators/ClaveEquipoGenerador";

interface ICrearEquipoDTO {
  clave_organizador: string;  // Clave del organizador (empresa)
  clave_entrenador: string;   // Clave del entrenador
  nombre_equipo: string;
  logo_equipo?: string;
  numero_licencia?: string;
  lugar_residencia?: {
    colonia?: string;
    municipio?: string;
    estado?: string;
    comunidad?: string;
  };
}

class EquipoService {
  /**
   * Método principal para crear equipo.
   */
  async crearEquipo(datos: ICrearEquipoDTO): Promise<IEquipo> {
    try {
      // Genera la clave única del equipo
      const claveEquipo = await ClaveEquipoGenerador.generarClaveEquipo(datos.nombre_equipo);
      const numerosIniciales = Array.from({ length: 99 }, (_, i) => i + 1);

      const nuevoEquipo = new Equipo({
        clave_organizador: datos.clave_organizador,
        clave_entrenador: datos.clave_entrenador,
        clave_organizacion: claveEquipo,  // Clave única del equipo
        nombre_equipo: datos.nombre_equipo,
        logo_equipo: datos.logo_equipo || '',
        
        datos_equipo: {
          fecha_creacion: new Date(),
          lugar_residencia: datos.lugar_residencia || {},
          numero_licencia: datos.numero_licencia || '',
        },
        
        numeros_camiseta: {
          disponibles: numerosIniciales,
          ocupados: [],
          numeros_retirados: []
        },
        
        estadisticas: {
          partidos_jugados: 0,
          partidos_ganados: 0,
          partidos_empatados: 0,
          partidos_perdidos: 0,
          goles_favor: 0,
          goles_contra: 0,
          puntos: 0
        },
        
        estado: 'activo',
        jugadores: []
      });

      const equipoGuardado = await nuevoEquipo.save();
      return equipoGuardado;

    } catch (error) {
      throw new Error(`Error al crear el equipo: ${error}`);
    }
  }
}

export default new EquipoService();
