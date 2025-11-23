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
        const { clave_organizador, clave_entrenador, nombre_equipo, logo_equipo, datos_equipo, } = req.body;
        const lugar_residencia = datos_equipo.lugar_residencia;
        const numero_licencia = datos_equipo.numero_licencia;
        // Validaciones básicas de entrada
        if (!clave_organizador || !clave_entrenador || !nombre_equipo) {
            res.status(400).json({
                ok: false,
                msg: 'Faltan datos obligatorios: clave_organizador, clave_entrenador o nombre_equipo.'
            });
            return;
        }
        // TODO: Opcional - Validar que existan el organizador y entrenador con esas claves
        // const organizadorExiste = await OrganizadorModel.findOne({ clave_organizacion: clave_organizador });
        // const entrenadorExiste = await EntrenadorModel.findOne({ clave_organizacion: clave_entrenador });
        const nuevoEquipo = await createEquipo_service_1.default.crearEquipo({
            clave_organizador,
            clave_entrenador,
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
            res.status(400).json({ success: false, message: 'ID de organizador o entrenador no válido.' });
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
const CrearEquipo = async (req, res) => {
    await (0, exports.crearEquipo)(req, res);
};
exports.CrearEquipo = CrearEquipo;
