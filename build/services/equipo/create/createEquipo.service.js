"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const Equipo_1 = __importDefault(require("../../../models/BD/Equipo"));
const ClaveEquipoGenerador_1 = __importDefault(require("./generators/ClaveEquipoGenerador"));
class EquipoService {
    /**
     * Método principal para crear equipo.
     */
    async crearEquipo(datos) {
        try {
            // Genera la clave única del equipo
            const claveEquipo = await ClaveEquipoGenerador_1.default.generarClaveEquipo(datos.nombre_equipo);
            const numerosIniciales = Array.from({ length: 99 }, (_, i) => i + 1);
            const nuevoEquipo = new Equipo_1.default({
                clave_organizador: datos.clave_organizador,
                clave_entrenador: datos.clave_entrenador,
                clave_organizacion: claveEquipo, // Clave única del equipo
                nombre_equipo: datos.nombre_equipo,
                logo_equipo: datos.logo_equipo || '',
                datos_equipo: {
                    fecha_creacion: new Date(),
                    lugar_residencia: datos.lugar_residencia || {},
                    numero_licencia: datos.numero_licencia || '',
                },
                numeros_camiseta: {
                    disponibles: numerosIniciales,
                    ocupados: [],
                    numeros_retirados: []
                },
                estadisticas: {
                    partidos_jugados: 0,
                    partidos_ganados: 0,
                    partidos_empatados: 0,
                    partidos_perdidos: 0,
                    goles_favor: 0,
                    goles_contra: 0,
                    puntos: 0
                },
                estado: 'activo',
                jugadores: []
            });
            const equipoGuardado = await nuevoEquipo.save();
            return equipoGuardado;
        }
        catch (error) {
            throw new Error(`Error al crear el equipo: ${error}`);
        }
    }
}
exports.default = new EquipoService();
