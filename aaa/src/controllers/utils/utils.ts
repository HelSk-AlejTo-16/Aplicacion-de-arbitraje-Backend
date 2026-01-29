
import fs from 'fs';
import path from 'path';

interface LogData {
  nivel: 'INFO' | 'WARN' | 'ERROR' | 'SUCCESS';
  controlador: string;
  metodo: string;
  mensaje: string;
  datos?: any;
  error?: any;
  timestamp: string;
  duracion_ms?: number;
}

export class Logger {
  private static logDir = path.join(__dirname, '../logs');
  private static logFile = path.join(this.logDir, 'partido.log');

  // Colores para consola
  private static colores = {
    INFO: '\x1b[36m',    // Cyan
    WARN: '\x1b[33m',    // Amarillo
    ERROR: '\x1b[31m',   // Rojo
    SUCCESS: '\x1b[32m', // Verde
    RESET: '\x1b[0m'
  };

  // Crear directorio de logs si no existe
  static inicializar() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  /**
   * Log principal
   */
  static log(data: Omit<LogData, 'timestamp'>) {
    this.inicializar();

    const logData: LogData = {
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
  private static logConsola(data: LogData) {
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
  private static logArchivo(data: LogData) {
    const logLine = JSON.stringify(data) + '\n';
    
    fs.appendFile(this.logFile, logLine, (err) => {
      if (err) {
        console.error('Error al escribir log:', err);
      }
    });
  }

  /**
   * Shortcuts para diferentes niveles
   */
  static info(controlador: string, metodo: string, mensaje: string, datos?: any) {
    this.log({ nivel: 'INFO', controlador, metodo, mensaje, datos });
  }

  static success(controlador: string, metodo: string, mensaje: string, datos?: any) {
    this.log({ nivel: 'SUCCESS', controlador, metodo, mensaje, datos });
  }

  static warn(controlador: string, metodo: string, mensaje: string, datos?: any) {
    this.log({ nivel: 'WARN', controlador, metodo, mensaje, datos });
  }

  static error(controlador: string, metodo: string, mensaje: string, error?: any, datos?: any) {
    this.log({ nivel: 'ERROR', controlador, metodo, mensaje, error, datos });
  }
}