// services/JornadaGeneratorService.ts (ACTUALIZADO)
import mongoose from 'mongoose';
import {
    IJornadaGenerada,
    IPartidosPorCategoria,
} from '../../../../models/types/jornada.types';
import Liga, { ILiga } from '../../../../models/BD/Liga';
import Cancha from '../../../../models/BD/Cancha';
import Usuario, { IUsuario } from '../../../../models/BD/Usuario.model';
import Equipo from '../../../../models/BD/Equipo';
import EquiposCategoriaService from '../equiposCategoria.service';
import Jornada from '../../../../models/BD/Jornada';
import { GetPartidosServices } from '../../partidos/getPartidos';

const getPartidosService = new GetPartidosServices();

export class GetJornadaService {

    /**
     * Genera jornadas automáticamente basado en el tipo de competencia
     * ACTUALIZADO: Ahora genera partidos por categoría
     */
    async getJornadasConEquiposByIdLiga(idLiga: string): Promise<IJornadaGenerada[]> {
        try {

            const jornadasObtenidas: IJornadaGenerada[] = [];

            // 2. Obtener información de la liga
            const liga = await Liga.findById(idLiga);
            if (!liga) throw new Error('Liga no encontrada');

            const jornadas = await Jornada.find({ id_liga: liga.id });

            for (const jornada of jornadas) {
                const partidosPorJornadaYCategoria: IPartidosPorCategoria[] = [];

                for (const categoria of liga.categorias_permitidas) {
                    const partidos = await getPartidosService.getPartidosByIdJornadaYCategoria(jornada.id,  categoria.toString());

                    const partidosCategoria: IPartidosPorCategoria = {
                        id_categoria:  categoria.toString(),
                        partidos: partidos
                    };
                    partidosPorJornadaYCategoria.push(partidosCategoria);
                }
                const jornadaG: IJornadaGenerada = {
                    numero_jornada: jornada.numero_jornada,
                    nombre_jornada: jornada.nombre_jornada,
                    fechas: {
                        inicio: jornada.fechas.inicio,
                        termino: jornada.fechas.termino,
                    },
                    categorias: partidosPorJornadaYCategoria,
                    estado: 'programada',

                };

                jornadasObtenidas.push(jornadaG);
            }

            return jornadasObtenidas;
        } catch (error) {
            console.error('Error generando jornadas:', error);
            throw error;
        }
    }

}

export default new GetJornadaService();