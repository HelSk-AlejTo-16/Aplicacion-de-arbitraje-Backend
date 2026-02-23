"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetPartidosServices = void 0;
const Liga_1 = __importDefault(require("../../../models/BD/Liga"));
const Usuario_model_1 = __importDefault(require("../../../models/BD/Usuario.model"));
const Partido_1 = __importDefault(require("../../../models/BD/Partido"));
const Jornada_1 = __importDefault(require("../../../models/BD/Jornada"));
class GetPartidosServices {
    /**
     * Genera jornadas automáticamente basado en el tipo de competencia
     * ACTUALIZADO: Ahora genera partidos por categoría
     */
    async getPartidosByIdLiga(idLiga) {
        try {
            // 2. Obtener información de la liga
            const liga = await Liga_1.default.findById(idLiga);
            if (!liga)
                throw new Error('Liga no encontrada');
            const partidos = await Partido_1.default.find({ id_liga: liga.id });
            return partidos;
        }
        catch (error) {
            console.error('Error generando jornadas:', error);
            throw error;
        }
    }
    async getPartidosByIdArbitro(idUsuario) {
        try {
            // 2. Obtener información de la liga
            let user = await Usuario_model_1.default.findOne({ id_usuario: idUsuario });
            if (!user) {
                user = await Usuario_model_1.default.findById(idUsuario);
            }
            if (!user) {
                throw new Error('Arbitro no encontrado');
            }
            const partidos = await Partido_1.default.find({ 'arbitraje.id_arbitro_principal': user._id });
            return partidos;
        }
        catch (error) {
            console.error('Error generando jornadas:', error);
            throw error;
        }
    }
    async getPartidosByIdJornada(idJornada) {
        try {
            const jornada = await Jornada_1.default.findById(idJornada);
            if (!jornada)
                throw new Error('Liga no encontrada');
            const partidos = await Partido_1.default.find({ id_jornada: jornada.id });
            return partidos;
        }
        catch (error) {
            console.error('Error generando jornadas:', error);
            throw error;
        }
    }
    async getPartidosByIdJornadaYCategoria(idJornada, idCategoria) {
        try {
            const jornada = await Jornada_1.default.findById(idJornada);
            if (!jornada)
                throw new Error('Liga no encontrada');
            const partidos = await Partido_1.default.find({ $and: [{ id_jornada: jornada.id }, { id_categoria: idCategoria }] });
            return partidos;
        }
        catch (error) {
            console.error('Error generando jornadas:', error);
            throw error;
        }
    }
}
exports.GetPartidosServices = GetPartidosServices;
