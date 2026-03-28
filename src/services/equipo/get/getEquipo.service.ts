import Equipo from '../../../models/BD/Equipo';
import Usuario from '../../../models/BD/Usuario.model';
import EstadisticasLiga from '../../../models/BD/relation/EstadisticasLiga';

export class GetEquipoService {

  // Función auxiliar para obtener categorías desde los jugadores
  private static async obtenerCategorias(jugadores: any[]): Promise<number[]> {
    if (!jugadores || jugadores.length === 0) {
      return [];
    }

    try {
      // Obtener los IDs de los jugadores
      const jugadorIds = jugadores.map(j => j.id_jugador);

      // Buscar los usuarios (jugadores) con sus fechas de nacimiento
      const usuarios = await Usuario.find({
        _id: { $in: jugadorIds }
      }).select('datos_personales.fecha_nacimiento');

      // Extraer años únicos de nacimiento
      const añosUnicos = [...new Set(
        usuarios
          .filter(usuario => usuario.datos_personales?.fecha_nacimiento)
          .map(usuario =>
            new Date(usuario.datos_personales.fecha_nacimiento).getFullYear()
          )
      )].sort((a, b) => a - b); // Ordenar ascendente

      return añosUnicos;
    } catch (error) {
      console.error('Error al obtener categorías:', error);
      return [];
    }
  }

  // Función para enriquecer el equipo con categorías
  private static async enriquecerEquipoConCategorias(equipo: any): Promise<any> {
    const categorias = await this.obtenerCategorias(equipo.jugadores);

    return {
      ...equipo.toObject ? equipo.toObject() : equipo,
      categorias
    };
  }

  // Función para enriquecer múltiples equipos con categorías
  private static async enriquecerEquiposConCategorias(equipos: any[]): Promise<any[]> {
    return Promise.all(
      equipos.map(equipo => this.enriquecerEquipoConCategorias(equipo))
    );
  }

  static async obtenerPorId(_id: string): Promise<any> {
    const equipo = await Equipo.findOne({ _id });

    if (!equipo) {
      throw new Error('Equipo no encontrado');
    }

    return await this.enriquecerEquipoConCategorias(equipo);
  }

  static async obtenerPorClaveOrganizacion(clave: string): Promise<any> {
    const equipo = await Equipo.find({
      'clave_organizador': clave.toUpperCase(),
    })
    if (!equipo) {
      throw new Error("Equipo no encontrado con esa clave");
    }

    return await this.enriquecerEquipoConCategorias(equipo);
  }

  static async obtenerPorNombre(nombre: string): Promise<any> {
    const equipo = await Equipo.findOne({
      'nombre_equipo': { $regex: new RegExp(`^${nombre}$`, 'i') }
    })

    if (!equipo) {
      throw new Error("No hay ninguno equipo que coincida con ese nombre");
    }

    return await this.enriquecerEquipoConCategorias(equipo);
  }

  // Retorna TODOS los equipos de un organizador
  static async obtenerPorClaveOrganizador(clave: string): Promise<any> {
    const equipos = await Equipo.find({
      clave_organizador: clave.toUpperCase()
    });

    if (equipos.length === 0) {
      throw new Error('Ese organizador todavía no tiene ningún equipo a su cargo');
    }

    return await this.enriquecerEquiposConCategorias(equipos);
  }

  // Retorna TODOS los equipos de un entrenador
  static async obtenerPorClaveEntrenador(clave: string): Promise<any> {
    const equipos = await Equipo.find({
      clave_entrenador: clave.toUpperCase()
    });

    if (equipos.length === 0) {
      throw new Error('Ese entrenador todavía no tiene ningún equipo a su cargo');
    }

    return await this.enriquecerEquiposConCategorias(equipos);
  }

  static async obtenerTodosLosEquipos(): Promise<any> {
    const equipos = await Equipo.find().lean();
    return await this.enriquecerEquiposConCategorias(equipos);
  }

  static async obtenerEstadisticasAgrupadas(id_equipo: string): Promise<any> {
    const estadisticasLiga = await EstadisticasLiga.find({ id_equipo })
      .populate('id_liga', 'nombre_liga temporada')
      .lean();
    return estadisticasLiga;
  }
}