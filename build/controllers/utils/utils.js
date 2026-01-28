"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.Logger = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
class Logger {
    // Crear directorio de logs si no existe
    static inicializar() {
        if (!fs_1.default.existsSync(this.logDir)) {
            fs_1.default.mkdirSync(this.logDir, { recursive: true });
        }
    }
    /**
     * Log principal
     */
    static log(data) {
        this.inicializar();
        const logData = {
            ...data,
            timestamp: new Date().toISOString()
        };
        // Log en consola con colores
        this.logConsola(logData);
        // Log en archivo
        this.logArchivo(logData);
    }
    /**
     * Log en consola con formato
     */
    static logConsola(data) {
        const color = this.colores[data.nivel];
        const reset = this.colores.RESET;
        console.log(`${color}[${data.nivel}]${reset} ${data.timestamp}`);
        console.log(`${color}►${reset} ${data.controlador}.${data.metodo}`);
        console.log(`${color}►${reset} ${data.mensaje}`);
        if (data.datos) {
            console.log(`${color}►${reset} Datos:`, JSON.stringify(data.datos, null, 2));
        }
        if (data.error) {
            console.log(`${color}►${reset} Error:`, data.error);
        }
        if (data.duracion_ms) {
            console.log(`${color}►${reset} Duración: ${data.duracion_ms}ms`);
        }
        console.log('─'.repeat(80));
    }
    /**
     * Log en archivo
     */
    static logArchivo(data) {
        const logLine = JSON.stringify(data) + '\n';
        fs_1.default.appendFile(this.logFile, logLine, (err) => {
            if (err) {
                console.error('Error al escribir log:', err);
            }
        });
    }
    /**
     * Shortcuts para diferentes niveles
     */
    static info(controlador, metodo, mensaje, datos) {
        this.log({ nivel: 'INFO', controlador, metodo, mensaje, datos });
    }
    static success(controlador, metodo, mensaje, datos) {
        this.log({ nivel: 'SUCCESS', controlador, metodo, mensaje, datos });
    }
    static warn(controlador, metodo, mensaje, datos) {
        this.log({ nivel: 'WARN', controlador, metodo, mensaje, datos });
    }
    static error(controlador, metodo, mensaje, error, datos) {
        this.log({ nivel: 'ERROR', controlador, metodo, mensaje, error, datos });
    }
}
exports.Logger = Logger;
_a = Logger;
Logger.logDir = path_1.default.join(__dirname, '../logs');
Logger.logFile = path_1.default.join(_a.logDir, 'partido.log');
// Colores para consola
Logger.colores = {
    INFO: '\x1b[36m', // Cyan
    WARN: '\x1b[33m', // Amarillo
    ERROR: '\x1b[31m', // Rojo
    SUCCESS: '\x1b[32m', // Verde
    RESET: '\x1b[0m'
};
