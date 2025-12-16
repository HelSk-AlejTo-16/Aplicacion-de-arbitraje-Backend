"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CrearEquipo = exports.crearEquipo = void 0;
const cloudinary_service_1 = require("../../../services/cloudinary/cloudinary.service");
const createEquipo_service_1 = __importDefault(require("../../../services/equipo/create/createEquipo.service"));
/**
 * Crea un nuevo equipo.
 * Ruta: POST /api/equipos
 */
const crearEquipo = async (req, res) => {
    try {
        let urlLogoEquipo = '';
        if (req.file) {
            console.log('📤 Subiendo logo a Cloudinary...');
            const resultado = await cloudinary_service_1.CloudinaryService.subirArchivo(req.file.path, 'equipos/logos' // Carpeta en Cloudinary
            );
            urlLogoEquipo = resultado.url;
        }
        else {
            console.log('⚠️ No se subió archivo de logo, se dejará vacío o default');
        }
        let datosEquipo = req.body.datos_equipo;
        if (typeof datosEquipo === 'string') {
            try {
                datosEquipo = JSON.parse(datosEquipo);
            }
            catch (e) {
                console.error('Error parseando datos_equipo, usando body plano o vacío');
                datosEquipo = {};
            }
        }
        else {
            datosEquipo = datosEquipo || {};
        }
        // Extraemos los valores, buscando en el objeto parseado O en la raíz del body (por flexibilidad)
        const lugar_residencia = datosEquipo.lugar_residencia || req.body.lugar_residencia;
        const numero_licencia = datosEquipo.numero_licencia || req.body.numero_licencia;
        // Datos directos
        const { clave_organizador, clave_entrenador, nombre_equipo } = req.body;
        // 3. Validaciones
        // -----------------------------------------------------
        if (!clave_organizador || !clave_entrenador || !nombre_equipo) {
            // Importante: Si fallan las validaciones y SI se subió una imagen, 
            // deberíamos borrarla de Cloudinary para no dejar basura. (Opcional avanzado)
            res.status(400).json({
                ok: false,
                msg: 'Faltan datos obligatorios: clave_organizador, clave_entrenador o nombre_equipo.'
            });
            return;
        }
        // 4. Llamar al Servicio
        // -----------------------------------------------------
        const nuevoEquipo = await createEquipo_service_1.default.crearEquipo({
            clave_organizador,
            clave_entrenador,
            nombre_equipo,
            logo_equipo: urlLogoEquipo, // <--- Aquí pasamos la URL de Cloudinary
            lugar_residencia,
            numero_licencia
        });
        // 5. Respuesta Exitosa
        res.status(200).json({
            success: true,
            message: 'Equipo creado exitosamente',
            data: nuevoEquipo
        });
    }
    catch (error) {
        console.error('❌ Error en crearEquipo:', error);
        if (error.message.includes('Cast to ObjectId failed')) {
            res.status(400).json({ success: false, message: 'ID de organizador o entrenador no válido.' });
            return;
        }
        res.status(500).json({
            success: false,
            message: 'Hubo un error al crear el equipo',
            error: error.message || 'Error interno del servidor'
        });
    }
};
exports.crearEquipo = crearEquipo;
const CrearEquipo = async (req, res) => {
    await (0, exports.crearEquipo)(req, res);
};
exports.CrearEquipo = CrearEquipo;
