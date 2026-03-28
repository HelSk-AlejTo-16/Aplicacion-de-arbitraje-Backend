"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetEquipoService = void 0;
const Equipo_1 = __importDefault(require("../../../models/BD/Equipo"));
const Usuario_model_1 = __importDefault(require("../../../models/BD/Usuario.model"));
const EstadisticasLiga_1 = __importDefault(require("../../../models/BD/relation/EstadisticasLiga"));
class GetEquipoService {
    // Función auxiliar para obtener categorías desde los jugadores
    static async obtenerCategorias(jugadores) {
        if (!jugadores || jugadores.length === 0) {
            return [];
        }
        try {
            // Obtener los IDs de los jugadores
            const jugadorIds = jugadores.map(j => j.id_jugador);
            // Buscar los usuarios (jugadores) con sus fechas de nacimiento
            const usuarios = await Usuario_model_1.default.find({
                _id: { $in: jugadorIds }
            }).select('datos_personales.fecha_nacimiento');
            // Extraer años únicos de nacimiento
            const añosUnicos = [...new Set(usuarios
                    .filter(usuario => usuario.datos_personales?.fecha_nacimiento)
                    .map(usuario => new Date(usuario.datos_personales.fecha_nacimiento).getFullYear()))].sort((a, b) => a - b); // Ordenar ascendente
            return añosUnicos;
        }
        catch (error) {
            console.error('Error al obtener categorías:', error);
            return [];
        }
    }
    // Función para enriquecer el equipo con categorías
    static async enriquecerEquipoConCategorias(equipo) {
        const categorias = await this.obtenerCategorias(equipo.jugadores);
        return {
            ...equipo.toObject ? equipo.toObject() : equipo,
            categorias
        };
    }
    // Función para enriquecer múltiples equipos con categorías
    static async enriquecerEquiposConCategorias(equipos) {
        return Promise.all(equipos.map(equipo => this.enriquecerEquipoConCategorias(equipo)));
    }
    static async obtenerPorId(_id) {
        const equipo = await Equipo_1.default.findOne({ _id });
        if (!equipo) {
            throw new Error('Equipo no encontrado');
        }
        return await this.enriquecerEquipoConCategorias(equipo);
    }
    static async obtenerPorClaveOrganizacion(clave) {
        const equipo = await Equipo_1.default.find({
            'clave_organizador': clave.toUpperCase(),
        });
        if (!equipo) {
            throw new Error("Equipo no encontrado con esa clave");
        }
        return await this.enriquecerEquipoConCategorias(equipo);
    }
    static async obtenerPorNombre(nombre) {
        const equipo = await Equipo_1.default.findOne({
            'nombre_equipo': { $regex: new RegExp(`^${nombre}$`, 'i') }
        });
        if (!equipo) {
            throw new Error("No hay ninguno equipo que coincida con ese nombre");
        }
        return await this.enriquecerEquipoConCategorias(equipo);
    }
    // Retorna TODOS los equipos de un organizador
    static async obtenerPorClaveOrganizador(clave) {
        const equipos = await Equipo_1.default.find({
            clave_organizador: clave.toUpperCase()
        });
        if (equipos.length === 0) {
            throw new Error('Ese organizador todavía no tiene ningún equipo a su cargo');
        }
        return await this.enriquecerEquiposConCategorias(equipos);
    }
    // Retorna TODOS los equipos de un entrenador
    static async obtenerPorClaveEntrenador(clave) {
        const equipos = await Equipo_1.default.find({
            clave_entrenador: clave.toUpperCase()
        });
        if (equipos.length === 0) {
            throw new Error('Ese entrenador todavía no tiene ningún equipo a su cargo');
        }
        return await this.enriquecerEquiposConCategorias(equipos);
    }
    static async obtenerTodosLosEquipos() {
        const equipos = await Equipo_1.default.find().lean();
        return await this.enriquecerEquiposConCategorias(equipos);
    }
    static async obtenerEstadisticasAgrupadas(id_equipo) {
        const estadisticasLiga = await EstadisticasLiga_1.default.find({ id_equipo })
            .populate('id_liga', 'nombre_liga temporada')
            .lean();
        return estadisticasLiga;
    }
}
exports.GetEquipoService = GetEquipoService;
