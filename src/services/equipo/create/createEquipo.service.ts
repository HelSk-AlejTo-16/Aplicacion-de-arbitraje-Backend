import Equipo, { IEquipo } from "../../../models/BD/Equipo";
import ClaveEquipoGenerador from "./generators/ClaveEquipoGenerador";
interface ICrearEquipoDTO {
    id_organizador: string;
    id_entrenador: string;
    nombre_equipo: string;
    logo_equipo?: string;
    numero_licencia?:string;
    
    lugar_residencia?: {
        colonia?: string;
        municipio?: string;
        estado?: string;
    };
}
class EquipoService {
    /**
         * Método principal para crear equipo.
         */

    async crearEquipo(datos: ICrearEquipoDTO): Promise<IEquipo> {
        try {
        const licenciaUnica = await ClaveEquipoGenerador.generarClaveEquipo(datos.nombre_equipo);
        const numerosIniciales = Array.from({ length: 99 }, (_, i) => i + 1);


        const nuevoEquipo = new Equipo({
            id_organizador: datos.id_organizador,
            id_entrenador: datos.id_entrenador,
            nombre_equipo: datos.nombre_equipo,
            logo_equipo: datos.logo_equipo || '',
            clave_organizacion: licenciaUnica,

            //Mapeo de datos administrativos
            datos_equipo: {
                fecha_creacion: new Date(),
                lugar_residencia: datos.lugar_residencia || {}, // Evita error si es undefined
                numero_licencia: datos.numero_licencia || '',

            },

            // Inicialización de lógica de juego
            numeros_camiseta: {
                disponibles: numerosIniciales,
                ocupados: [],
                numeros_retirados: []
            },

            // Valores por defecto explícitos (opcional, pero buena práctica)
            estadisticas: {
                partidos_jugados: 0,
                puntos: 0
            },

            estado: 'activo',
            jugadores: [] // El equipo nace sin jugadores
        });
        const equipoGuardado = await nuevoEquipo.save();
        return equipoGuardado;


    } catch(error) {
        throw new Error(`Error al crear el equipo: ${error}`);
    }
}
}

export default new EquipoService();