"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Liga_1 = __importDefault(require("../../../models/BD/Liga"));
class getLigaService {
    /**
        * Obtiene el detalle completo de una liga con información poblada.
        */
    async obtenerDetalleLiga(id) {
        const liga = await Liga_1.default.findById(id)
            //.populate('equipos_inscritos')
            // .populate('categorias_permitidas')
            //.populate('arbitros_inscritos')
            // .populate('canchas_previstas')
            .lean();
        return liga;
    }
    /**
     * Obtiene todas las ligas de un organizador específico.
     */
    async obtenerLigasPorOrganizador(claveOrganizador) {
        return await Liga_1.default.find({ id_organizador: claveOrganizador })
            .sort({ fecha_creacion: -1 })
            .lean();
    }
    /**
     * Obtiene ligas filtradas por estado.
     */
    async obtenerLigasPorEstado(estado) {
        return await Liga_1.default.find({ estado })
            .sort({ fecha_creacion: -1 })
            .lean();
    }
    /**
     * Obtiene ligas por temporada.
     */
    async obtenerLigasPorTemporada(temporada) {
        return await Liga_1.default.find({ temporada })
            .sort({ fecha_creacion: -1 })
            .lean();
    }
    /**
     * Obtiene todas las ligas (con paginación opcional).
     */
    async obtenerTodasLasLigas(limite, pagina) {
        const skip = pagina && limite ? (pagina - 1) * limite : 0;
        const query = Liga_1.default.find().sort({ fecha_creacion: -1 });
        if (limite) {
            query.limit(limite).skip(skip);
        }
        return await query.lean();
    }
}
exports.default = new getLigaService();
