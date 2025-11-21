"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CrearEquipo = exports.crearEquipo = void 0;
const createEquipo_service_1 = __importDefault(require("../../../services/equipo/create/createEquipo.service"));
/**
   * Crea un nuevo equipo.
   * Ruta: POST /api/equipos
*/
const crearEquipo = async (req, res) => {
    try {
        // 1. Extracción de datos (Body Parser)
        // No hace falta extraer uno por uno si tu DTO en el servicio coincide con el body,
        // pero por seguridad y claridad, podemos pasarlo directamente.
        const { id_organizador, id_entrenador, nombre_equipo, logo_equipo, lugar_residencia, numero_licencia } = req.body;
        // 2. Validaciones básicas de entrada (antes de llamar al servicio)
        if (!id_organizador || !id_entrenador || !nombre_equipo) {
            res.status(400).json({
                ok: false,
                msg: 'Faltan datos obligatorios: id_organizador, id_entrenador o nombre_equipo.'
            });
            return;
        }
        // 3. Llamada al Servicio (Lógica de Negocio)
        const nuevoEquipo = await createEquipo_service_1.default.crearEquipo({
            id_organizador,
            id_entrenador,
            nombre_equipo,
            logo_equipo,
            lugar_residencia,
            numero_licencia
        });
        // 4. Respuesta Exitosa
        res.status(200).json({
            success: true,
            message: 'Equipo creado exitosamente',
            data: nuevoEquipo
        });
        return;
    }
    catch (error) {
        console.error('Error en crearEquipo:', error);
        // Manejo de errores específicos (opcional)
        // Si el servicio lanza un error conocido (ej. ID inválido), podrías devolver 400
        if (error.message.includes('Cast to ObjectId failed')) {
            res.status(400).json({ ok: false, msg: 'ID de organizador o entrenador no válido.' });
        }
        res.status(500).json({
            success: false,
            message: 'Hubo un error al crear el equipo',
            error: error.message || 'Error interno del servidor'
        });
        return;
    }
};
exports.crearEquipo = crearEquipo;
// Exportamos una instancia para usarla directamente en las rutas
const CrearEquipo = async (req, res) => {
    await (0, exports.crearEquipo)(req, res);
};
exports.CrearEquipo = CrearEquipo;
