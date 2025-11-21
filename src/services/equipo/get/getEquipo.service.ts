import Equipo from '../../../models/BD/Equipo'
export class GetEquipoService {
    static async obtenerPorId(_id: string): Promise<any> {
        const equipo = await Equipo.findOne({_id});

        if (!equipo) {
            throw new Error('Equipo no encontrado');
        }
        return equipo;

    }
    static async obtenerPorClaveOrganizacion(clave: string): Promise<any> {
        const equipo = await Equipo.findOne({
            'clave_organizacion': clave.toUpperCase(),

        })
        if (!equipo) {
            throw new Error("Equipo no encontrado con esa clave");
        }
        return equipo;

    }

    static async obtenerPorNombre(nombre: string): Promise<any> {
    const equipo = await Equipo.findOne({
        'nombre_equipo': { $regex: new RegExp(`^${nombre}$`, 'i') } // Case insensitive
    })
    if (!equipo) {
        throw new Error("No hay ninguno equipo que coincida con ese nombre");
    }
    return equipo;
}

   // Retorna TODOS los equipos de un organizador
  static async obtenerPorClaveOrganizador(clave: string): Promise<any> {
    const equipos = await Equipo.find({
      clave_organizador: clave.toUpperCase()
    });
    if (equipos.length === 0) {
      throw new Error('Ese organizador todavía no tiene ningún equipo a su cargo');
    }
    return equipos;
  }

  // Retorna TODOS los equipos de un entrenador
  static async obtenerPorClaveEntrenador(clave: string): Promise<any> {
    const equipos = await Equipo.find({
      clave_entrenador: clave.toUpperCase()
    });
    if (equipos.length === 0) {
      throw new Error('Ese entrenador todavía no tiene ningún equipo a su cargo');
    }
    return equipos;
  }
    static async obtenerTodosLosEquipos(): Promise<any> {
        return await Equipo.find().lean();
    }

}