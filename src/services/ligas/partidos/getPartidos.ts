// services/JornadaGeneratorService.ts (ACTUALIZADO)
import {
    IArbitroDisponibilidad,
    IEquipoDisponibilidad,
    IGeneracionPartidosConfig,
    IHorarioDisponible,
    IJornadaGenerada,
    IPartidoGenerado,
    IPartidosPorCategoria,
    IValidacionResult
} from '../../../models/types/calendar.types';
import Liga, { ILiga } from '../../../models/BD/Liga';
import Cancha from '../../../models/BD/Cancha';
import Usuario, { IUsuario } from '../../../models/BD/Usuario.model';
import Equipo from '../../../models/BD/Equipo';
import Partido, { IPartido } from '../../../models/BD/Partido';
import Jornada from '../../../models/BD/Jornada';


export class GetPartidosServices {

    /**
     * Genera jornadas automáticamente basado en el tipo de competencia
     * ACTUALIZADO: Ahora genera partidos por categoría
     */
    async getPartidosByIdLiga(idLiga: string): Promise<IPartido[]> {
        try {

            // 2. Obtener información de la liga
            const liga = await Liga.findById(idLiga);
            if (!liga) throw new Error('Liga no encontrada');

            const partidos = await Partido.find({ id_liga: liga.id });

            return partidos;
        } catch (error) {
            console.error('Error generando jornadas:', error);
            throw error;
        }
    }

    async getPartidosByIdArbitro(idUsuario: string): Promise<IPartido[]> {
        try {

            // 2. Obtener información de la liga
            let user = await Usuario.findOne({ id_usuario: idUsuario });

            if (!user) {
                user = await Usuario.findById(idUsuario);
            }
            if (!user) {
                throw new Error('Arbitro no encontrado');
            }

            const partidos = await Partido.find({ 'arbitraje.id_arbitro_principal': user._id });

            return partidos;
        } catch (error) {
            console.error('Error generando jornadas:', error);
            throw error;
        }
    }


    async getPartidosByIdJornada(idJornada: string): Promise<IPartido[]> {
        try {
            const jornada = await Jornada.findById(idJornada);
            if (!jornada) throw new Error('Liga no encontrada');

            const partidos = await Partido.find({ id_jornada: jornada.id });

            return partidos;
        } catch (error) {
            console.error('Error generando jornadas:', error);
            throw error;
        }
    }

    async getPartidosByIdJornadaYCategoria(idJornada: string, idCategoria: string): Promise<IPartido[]> {
        try {
            const jornada = await Jornada.findById(idJornada);
            if (!jornada) throw new Error('Liga no encontrada');

            const partidos = await Partido.find({ $and: [{ id_jornada: jornada.id }, { id_categoria: idCategoria }] });

            return partidos;
        } catch (error) {
            console.error('Error generando jornadas:', error);
            throw error;
        }
    }

}