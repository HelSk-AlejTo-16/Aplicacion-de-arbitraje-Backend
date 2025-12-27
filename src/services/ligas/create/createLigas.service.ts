import Liga, { ILiga } from "../../../models/BD/Liga";
import Complejo from "../../../models/BD/Complejo";
import { Organizador } from "../../../models/user_models/usuarios/Organizador.model";
interface ICrearLigaDTO {
    clave_organizador: string;
    nombre_liga: string;
    temporada: string;
    ubicacion: {
        tipo: 'Municipal' | 'Estatal' | 'Pais';
        municipio?: string;
        estado?: string;
    };
    fechas: {
        inicio: Date;
        termino: Date;
        inscripcion_inicio?: Date;
        inscripcion_termino?: Date;
    };
    configuracion?: {
        puntos_por_victoria?: number;
        puntos_por_empate?: number;
        puntos_por_derrota?: number;
        duracion_partido_minutos?: number;
        reglamento_especial?: string;
    };
      tipo_calendario: 'fin_de_semana' | 'entre_semana' | 'mixto';
    categorias_permitidas: string[]; // IDs de categorías
}

class LigaCreateService {
    async crearLiga(datos: ICrearLigaDTO): Promise<ILiga> {
        try {
            
            const nuevaLiga = new Liga({
                id_organizador: datos.clave_organizador,
                nombre_liga: datos.nombre_liga,
                temporada: datos.temporada,
                ubicacion: datos.ubicacion,
                fechas: datos.fechas,
                configuracion: datos.configuracion, 
                categorias_permitidas: datos.categorias_permitidas,
               estado: 'inactiva',
               equipos_inscritos: [],
               arbitros_inscritos: [],
               canchas_previsas:[]
            });

            // Validaciones de negocio (opcional)
            if (nuevaLiga.fechas.inicio >= nuevaLiga.fechas.termino) {
                throw new Error('La fecha de inicio debe ser anterior a la de término');
            }

            await nuevaLiga.save();
            return nuevaLiga;
            
        } catch (error) {
      throw new Error(`Error al crear el equipo: ${error}`);
    }
  }
}

export default new LigaCreateService();