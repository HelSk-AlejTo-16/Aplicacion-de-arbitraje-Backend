"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClaveArbitroGenerator = void 0;
const Usuario_model_1 = __importDefault(require("../../../../models/BD/Usuario.model"));
class ClaveArbitroGenerator {
    async generarCodigoArbitro(nombre, apellidoP, apellidoM, fechaNacimiento) {
        const normalizarTexto = (texto) => {
            return texto
                .toUpperCase()
                .trim()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/Ñ/g, 'N')
                .replace(/[^A-Z]/g, '');
        };
        const nombreLimpio = normalizarTexto(nombre);
        const codigoNombre = (nombreLimpio.substring(0, 3) + 'XXX').substring(0, 3);
        const patronBase = `ARB-${codigoNombre}`;
        const organizadoresExistentes = await Usuario_model_1.default.find({
            tipo: 'arbitro',
            'datos_especificos.clave_organizacion': new RegExp(`^${patronBase}\\d{3}-`)
        }).sort({ 'datos_especificos.clave_organizacion': -1 });
        let contador = 1;
        if (organizadoresExistentes.length > 0) {
            const ultimaClave = organizadoresExistentes[0].datos_especificos.clave_organizacion;
            const match = ultimaClave.match(/ORG-[A-Z]{3}(\d{3})-/);
            if (match) {
                contador = parseInt(match[1]) + 1;
            }
        }
        const contadorStr = contador.toString().padStart(3, '0');
        const apellidoPLimpio = normalizarTexto(apellidoP);
        const apellidoMLimpio = normalizarTexto(apellidoM);
        const codigoApellidos = (apellidoPLimpio.substring(0, 2) +
            apellidoMLimpio.substring(0, 1) +
            'XXX').substring(0, 3);
        const año = fechaNacimiento.getFullYear().toString().slice(-2);
        const claveCompleta = `ARB-${codigoNombre}${contadorStr}-${codigoApellidos}${año}`;
        const existeClave = await Usuario_model_1.default.findOne({
            tipo: 'arbitro',
            'datos_especificos.clave_organizacion': claveCompleta
        });
        if (existeClave) {
            const sufijo = Math.floor(Math.random() * 10);
            return `${claveCompleta}${sufijo}`;
        }
        return claveCompleta;
    }
}
exports.ClaveArbitroGenerator = ClaveArbitroGenerator;
exports.default = new ClaveArbitroGenerator();
