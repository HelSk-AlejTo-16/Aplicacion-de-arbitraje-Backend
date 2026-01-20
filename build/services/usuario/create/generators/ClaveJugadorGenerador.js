"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClaveParticipanteGenerator = void 0;
const Usuario_model_1 = __importDefault(require("../../../../models/BD/Usuario.model"));
class ClaveParticipanteGenerator {
    normalizarTexto(texto) {
        return texto
            .toUpperCase()
            .trim()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/Ñ/g, 'N')
            .replace(/[^A-Z]/g, '');
    }
    async generarClaveParticipante(nombre, apellidoP, apellidoM, fechaNacimiento) {
        const nombreLimpio = this.normalizarTexto(nombre);
        const codigoNombre = (nombreLimpio.substring(0, 3) + 'XXX').substring(0, 3);
        const apellidoPLimpio = this.normalizarTexto(apellidoP);
        const apellidoMLimpio = this.normalizarTexto(apellidoM);
        const codigoApellidos = (apellidoPLimpio.substring(0, 2) +
            apellidoMLimpio.substring(0, 1) +
            'XXX').substring(0, 3);
        const año = fechaNacimiento.getFullYear().toString().slice(-2);
        const patronBase = `PAR-${codigoNombre}`;
        const regexBusqueda = new RegExp(`^${patronBase}(\\d{3})-`);
        const usuariosExistentes = await Usuario_model_1.default.find({
            tipo: 'participante',
            id_usuario: regexBusqueda
        }).sort({ id_usuario: -1 });
        let contador = 1;
        if (usuariosExistentes.length > 0) {
            const ultimoId = usuariosExistentes[0].id_usuario;
            const match = ultimoId.match(regexBusqueda);
            if (match && match[1]) {
                contador = parseInt(match[1]) + 1;
            }
        }
        let claveCompleta;
        let existeClave;
        do {
            const contadorStr = contador.toString().padStart(3, '0');
            claveCompleta = `${patronBase}${contadorStr}-${codigoApellidos}${año}`;
            const existe = await Usuario_model_1.default.findOne({
                tipo: 'participante',
                id_usuario: claveCompleta
            });
            existeClave = !!existe;
            if (existeClave) {
                contador++;
            }
        } while (existeClave);
        return claveCompleta;
    }
}
exports.ClaveParticipanteGenerator = ClaveParticipanteGenerator;
exports.default = new ClaveParticipanteGenerator();
