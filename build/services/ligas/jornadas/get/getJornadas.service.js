"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetJornadaService = void 0;
const Liga_1 = __importDefault(require("../../../../models/BD/Liga"));
const Jornada_1 = __importDefault(require("../../../../models/BD/Jornada"));
const getPartidos_1 = require("../../partidos/getPartidos");
const getPartidosService = new getPartidos_1.GetPartidosServices();
class GetJornadaService {
    /**
     * Genera jornadas automáticamente basado en el tipo de competencia
     * ACTUALIZADO: Ahora genera partidos por categoría
     */
    async getJornadasConEquiposByIdLiga(idLiga) {
        try {
            const jornadasObtenidas = [];
            // 2. Obtener información de la liga
            const liga = await Liga_1.default.findById(idLiga);
            if (!liga)
                throw new Error('Liga no encontrada');
            const jornadas = await Jornada_1.default.find({ id_liga: liga.id });
            for (const jornada of jornadas) {
                const partidosPorJornadaYCategoria = [];
                for (const categoria of liga.categorias_permitidas) {
                    const partidos = await getPartidosService.getPartidosByIdJornadaYCategoria(jornada.id, categoria.toString());
                    const partidosCategoria = {
                        id_categoria: categoria.toString(),
                        partidos: partidos
                    };
                    partidosPorJornadaYCategoria.push(partidosCategoria);
                }
                const jornadaG = {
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
        }
        catch (error) {
            console.error('Error generando jornadas:', error);
            throw error;
        }
    }
}
exports.GetJornadaService = GetJornadaService;
exports.default = new GetJornadaService();
