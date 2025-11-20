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

    static async obtenerPorIdOrganizador(id: string): Promise<any> {
        const equipo = await Equipo.findOne({
            'id_organizador': id

        })
        if (!equipo) {
            throw new Error("Ese organizador todavía no tiene ningun equipo a su cargo");

        }
        return equipo;
    }

    static async obtenerPorIdEntrenador(id: string): Promise<any> {
        const equipo = await Equipo.findOne({
            'id_entrenador': id

        })
        if (!equipo) {
            throw new Error("Ese entrenador todavía no tiene ningun equipo a su cargo");

        }
        return equipo;
    }

    static async obtenerTodosLosEquipos(): Promise<any> {
        return await Equipo.find().lean();
    }

}