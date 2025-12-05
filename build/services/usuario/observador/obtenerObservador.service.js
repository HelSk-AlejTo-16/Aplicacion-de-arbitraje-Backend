"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetObservadorService = void 0;
const Usuario_model_1 = __importDefault(require("../../../models/BD/Usuario.model"));
class GetObservadorService {
    static async obtenerPorId(id) {
        const observador = await Usuario_model_1.default.findOne({ id_usuario: id, tipo: 'observador' })
            .select('-datos_personales.contraseña').lean();
        if (!observador) {
            throw new Error('Árbitro no encontrado');
        }
        return observador;
    }
    static async obtenerPorClaveOrganizacion(clave) {
        const observador = await Usuario_model_1.default.find({
            'clave_organizacion': clave.toUpperCase(),
            tipo: 'observador'
        })
            .select('-datos_personales.contraseña')
            .lean();
        if (!observador) {
            throw new Error('Árbitro no encontrado para esa organización');
        }
        return observador;
    }
    static async obtenerPorCorreo(correo) {
        const observador = await Usuario_model_1.default.findOne({
            'datos_personales.correo': correo.toLowerCase(),
            tipo: 'observador'
        })
            .select('-datos_personales.contraseña')
            .lean();
        if (!observador) {
            throw new Error('Organizador no encontrado con ese correo');
        }
        return observador;
    }
    static async obtenerPorCURP(curp) {
        const observador = await Usuario_model_1.default.findOne({
            'datos_personales.curp': curp.toUpperCase(),
            tipo: 'observador'
        })
            .select('-datos_personales.contraseña')
            .lean();
        if (!observador) {
            throw new Error('Organizador no encontrado con ese CURP');
        }
        return observador;
    }
    static async obtenerTodosLosObservadores() {
        return await Usuario_model_1.default.find({ tipo: 'observador' })
            .select('-datos_personales.contraseña')
            .lean();
    }
}
exports.GetObservadorService = GetObservadorService;
