"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetEquipoService = void 0;
const Equipo_1 = __importDefault(require("../../../models/BD/Equipo"));
class GetEquipoService {
    static async obtenerPorId(_id) {
        const equipo = await Equipo_1.default.findOne({ _id });
        if (!equipo) {
            throw new Error('Equipo no encontrado');
        }
        return equipo;
    }
    static async obtenerPorClaveOrganizacion(clave) {
        const equipo = await Equipo_1.default.findOne({
            'clave_organizacion': clave.toUpperCase(),
        });
        if (!equipo) {
            throw new Error("Equipo no encontrado con esa clave");
        }
        return equipo;
    }
    static async obtenerPorNombre(nombre) {
        const equipo = await Equipo_1.default.findOne({
            'nombre_equipo': { $regex: new RegExp(`^${nombre}$`, 'i') } // Case insensitive
        });
        if (!equipo) {
            throw new Error("No hay ninguno equipo que coincida con ese nombre");
        }
        return equipo;
    }
    // Retorna TODOS los equipos de un organizador
    static async obtenerPorClaveOrganizador(clave) {
        const equipos = await Equipo_1.default.find({
            clave_organizador: clave.toUpperCase()
        });
        if (equipos.length === 0) {
            throw new Error('Ese organizador todavía no tiene ningún equipo a su cargo');
        }
        return equipos;
    }
    // Retorna TODOS los equipos de un entrenador
    static async obtenerPorClaveEntrenador(clave) {
        const equipos = await Equipo_1.default.find({
            clave_entrenador: clave.toUpperCase()
        });
        if (equipos.length === 0) {
            throw new Error('Ese entrenador todavía no tiene ningún equipo a su cargo');
        }
        return equipos;
    }
    static async obtenerTodosLosEquipos() {
        return await Equipo_1.default.find().lean();
    }
}
exports.GetEquipoService = GetEquipoService;
