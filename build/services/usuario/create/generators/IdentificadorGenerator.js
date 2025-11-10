"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.IdentificadorGeneratorService = void 0;
// services/usuario/generators/IdentificadorGenerator.ts
const Usuario_model_1 = __importDefault(require("../../../../models/BD/Usuario.model"));
const ClaveOrganizadorGenerator_1 = __importDefault(require("./ClaveOrganizadorGenerator"));
class IdentificadorGeneratorService {
    async generar(tipo, datos) {
        switch (tipo) {
            case 'organizador':
                return await ClaveOrganizadorGenerator_1.default.generar(datos.datos_personales.nombre, datos.datos_personales.apellido_p, datos.datos_personales.apellido_m, new Date(datos.datos_personales.fecha_nacimiento));
            case 'participante':
                return await this.generarClaveParticipante();
            case 'entrenador':
                return await this.generarClaveEntrenador();
            case 'arbitro':
                return await this.generarClaveArbitro();
            default:
                throw new Error(`Tipo de usuario no soportado: ${tipo}`);
        }
    }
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
    async generarClaveArbitro() {
        const ultimoArbitro = await Usuario_model_1.default.findOne({
            tipo: 'arbitro'
        }).sort({ 'datos_especificos.clave_arbitro': -1 });
        let contador = 1;
        if (ultimoArbitro?.datos_especificos?.clave_arbitro) {
            const match = ultimoArbitro.datos_especificos.clave_arbitro.match(/ARB(\d+)/);
            if (match) {
                contador = parseInt(match[1]) + 1;
            }
        }
        return `ARB${contador.toString().padStart(6, '0')}`;
    }
}
exports.IdentificadorGeneratorService = IdentificadorGeneratorService;
exports.default = new IdentificadorGeneratorService();
