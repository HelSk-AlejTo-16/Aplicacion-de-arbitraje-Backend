"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClaveEquipoGenerador = void 0;
const Equipo_1 = __importDefault(require("../../../../models/BD/Equipo"));
class ClaveEquipoGenerador {
    normalizarTexto(texto) {
        // MEJORA: Quitamos artículos comunes para que la clave sea más única
        // Ej: "Los Leones" -> "LEONES" -> Clave "LEO"
        // Ej: "El Real" -> "REAL" -> Clave "REA"
        let textoLimpio = texto
            .toUpperCase()
            .trim()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '') // Quitar acentos
            .replace(/Ñ/g, 'N')
            .replace(/[^A-Z\s]/g, ''); // Dejar espacios temporalmente para separar palabras
        // Lista de palabras a ignorar al inicio
        const ignorar = ['LOS ', 'LAS ', 'EL ', 'LA ', 'UN ', 'UNA ', 'DE ', 'DEL '];
        for (const palabra of ignorar) {
            if (textoLimpio.startsWith(palabra)) {
                textoLimpio = textoLimpio.substring(palabra.length);
                break;
            }
        }
        // Finalmente quitamos espacios y dejamos solo letras
        return textoLimpio.replace(/\s/g, '');
    }
    async generarClaveEquipo(nombreEquipo) {
        const nombreLimpio = this.normalizarTexto(nombreEquipo);
        const anio = new Date().getFullYear();
        // Aseguramos que tenga al menos 3 letras rellenando con X si es corto
        const codigoNombre = (nombreLimpio.substring(0, 3).padEnd(3, 'X'));
        // Estructura base: EQP-LEO-2025
        const patronBase = `EQP-${codigoNombre}-${anio}`;
        // ERROR 2 CORREGIDO: Quitamos el guion al final de la regex
        // Buscamos algo que empiece con EQP-LEO-2025 seguido de 3 dígitos
        const regexBusqueda = new RegExp(`^${patronBase}(\\d{3})$`);
        // ERROR 1 CORREGIDO: Usamos 'clave_organizacion' que es como se llama en tu modelo
        const equiposExistentes = await Equipo_1.default.find({
            clave_organizacion: { $regex: new RegExp(`^${patronBase}`) }
        }).sort({ clave_organizacion: -1 }).limit(1); // Solo necesitamos el último
        let contador = 1;
        if (equiposExistentes.length > 0) {
            const ultimaClave = equiposExistentes[0].clave_organizacion;
            // Extraemos los últimos 3 dígitos
            // Ej: EQP-LEO-2025005 -> match será "005"
            const match = ultimaClave.match(/(\d{3})$/);
            if (match && match[1]) {
                contador = parseInt(match[1], 10) + 1;
            }
        }
        let claveCompleta;
        let existeClave;
        // Loop de seguridad por si hay concurrencia
        do {
            const contadorStr = contador.toString().padStart(3, '0');
            // Formato final: EQP-LEO-2025001
            claveCompleta = `${patronBase}${contadorStr}`;
            // ERROR 1 CORREGIDO AQUÍ TAMBIÉN
            const existe = await Equipo_1.default.findOne({ clave_organizacion: claveCompleta });
            existeClave = !!existe;
            if (existeClave) {
                contador++;
            }
        } while (existeClave);
        return claveCompleta;
    }
}
exports.ClaveEquipoGenerador = ClaveEquipoGenerador;
exports.default = new ClaveEquipoGenerador();
