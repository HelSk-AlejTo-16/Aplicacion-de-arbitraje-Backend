"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Liga_1 = __importDefault(require("../../../models/BD/Liga"));
class LigaCreateService {
    async crearLiga(datos) {
        try {
            const nuevaLiga = new Liga_1.default({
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
                canchas_previsas: []
            });
            // Validaciones de negocio (opcional)
            if (nuevaLiga.fechas.inicio >= nuevaLiga.fechas.termino) {
                throw new Error('La fecha de inicio debe ser anterior a la de término');
            }
            await nuevaLiga.save();
            return nuevaLiga;
        }
        catch (error) {
            throw new Error(`Error al crear el equipo: ${error}`);
        }
    }
}
exports.default = new LigaCreateService();
