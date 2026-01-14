"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IdentificadorGeneratorService = void 0;
const ClaveEntrenadorGenerador_1 = __importDefault(require("./ClaveEntrenadorGenerador"));
// services/usuario/generators/IdentificadorGenerator.ts
const Usuario_model_1 = __importDefault(require("../../../../models/BD/Usuario.model"));
const ClaveOrganizadorGenerator_1 = __importDefault(require("./ClaveOrganizadorGenerator"));
const ClaveArbitroGenerador_1 = __importDefault(require("./ClaveArbitroGenerador"));
const ClaveObservadorGenerator_1 = __importDefault(require("./ClaveObservadorGenerator"));
const ClaveJugadorGenerador_1 = __importDefault(require("./ClaveJugadorGenerador"));
class IdentificadorGeneratorService {
    async generar(tipo, datos) {
        switch (tipo) {
            case 'organizador':
                return await ClaveOrganizadorGenerator_1.default.generar(datos.datos_personales.nombre, datos.datos_personales.apellido_p, datos.datos_personales.apellido_m, new Date(datos.datos_personales.fecha_nacimiento));
            case 'arbitro':
                return await ClaveArbitroGenerador_1.default.generarCodigoArbitro(datos.datos_personales.nombre, datos.datos_personales.apellido_p, datos.datos_personales.apellido_m, new Date(datos.datos_personales.fecha_nacimiento));
            case 'entrenador':
                return await ClaveEntrenadorGenerador_1.default.generarCodigoEntrenador(datos.datos_personales.nombre, datos.datos_personales.apellido_p, datos.datos_personales.apellido_m, new Date(datos.datos_personales.fecha_nacimiento));
            case 'participante':
                return await ClaveJugadorGenerador_1.default.generarClaveParticipante(datos.datos_personales.nombre, datos.datos_personales.apellido_p, datos.datos_personales.apellido_m, new Date(datos.datos_personales.fecha_nacimiento));
            case 'observador':
                return await ClaveObservadorGenerator_1.default.generarCodigoObservador(datos.datos_personales.nombre, datos.datos_personales.apellido_p, datos.datos_personales.apellido_m, new Date(datos.datos_personales.fecha_nacimiento));
            default:
                throw new Error(`Tipo de usuario no soportado: ${tipo}`);
        }
    }
    //Y esto
    async generarClaveParticipante() {
        const ultimoParticipante = await Usuario_model_1.default.findOne({
            tipo: 'participante'
        }).sort({ 'datos_especificos.clave_participante': -1 });
        let contador = 1;
        if (ultimoParticipante?.datos_especificos?.clave_participante) {
            const match = ultimoParticipante.datos_especificos.clave_participante.match(/PART(\d+)/);
            if (match) {
                contador = parseInt(match[1]) + 1;
            }
        }
        return `PART${contador.toString().padStart(6, '0')}`;
    }
    //Corregir esto.
    async generarClaveEntrenador() {
        const ultimoEntrenador = await Usuario_model_1.default.findOne({
            tipo: 'entrenador'
        }).sort({ 'datos_especificos.clave_entrenador': -1 });
        let contador = 1;
        if (ultimoEntrenador?.datos_especificos?.clave_entrenador) {
            const match = ultimoEntrenador.datos_especificos.clave_entrenador.match(/ENTR(\d+)/);
            if (match) {
                contador = parseInt(match[1]) + 1;
            }
        }
        return `ENTR${contador.toString().padStart(6, '0')}`;
    }
}
exports.IdentificadorGeneratorService = IdentificadorGeneratorService;
exports.default = new IdentificadorGeneratorService();
