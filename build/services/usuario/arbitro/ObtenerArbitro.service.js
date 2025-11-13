"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetArbitroService = void 0;
const Usuario_model_1 = __importDefault(require("../../../models/BD/Usuario.model"));
class GetArbitroService {
    static async obtenerPorId(id) {
        const arbitro = await Usuario_model_1.default.findOne({ id_usuario: id, tipo: 'arbitro' })
            .select('-datos_personales.contraseña').lean();
        if (!arbitro) {
            throw new Error('Árbitro no encontrado');
        }
        return arbitro;
    }
    static async obtenerPorClaveOrganizacion(clave) {
        const arbitro = await Usuario_model_1.default.findOne({
            'clave_organizacion': clave.toUpperCase(),
            tipo: 'arbitro'
        })
            .select('-datos_personales.contraseña')
            .lean();
        if (!arbitro) {
            throw new Error('Árbitro no encontrado para esa organización');
        }
        return arbitro;
    }
    static async obtenerPorCorreo(correo) {
        const arbitro = await Usuario_model_1.default.findOne({
            'datos_personales.correo': correo.toLowerCase(),
            tipo: 'arbitro'
        })
            .select('-datos_personales.contraseña')
            .lean();
        if (!arbitro) {
            throw new Error('Organizador no encontrado con ese correo');
        }
        return arbitro;
    }
    static async obtenerPorCURP(curp) {
        const arbitro = await Usuario_model_1.default.findOne({
            'datos_personales.curp': curp.toUpperCase(),
            tipo: 'arbitro'
        })
            .select('-datos_personales.contraseña')
            .lean();
        if (!arbitro) {
            throw new Error('Organizador no encontrado con ese CURP');
        }
        return arbitro;
    }
    static async obtenerTodosLosArbitros() {
        return await Usuario_model_1.default.find({ tipo: 'arbitro' })
            .select('-datos_personales.contraseña')
            .lean();
    }
}
exports.GetArbitroService = GetArbitroService;
