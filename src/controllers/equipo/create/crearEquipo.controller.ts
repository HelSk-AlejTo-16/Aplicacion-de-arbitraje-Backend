import { FirebaseStorageService } from "../../../services/firebase/firebase.service";
import createEquipoService from "../../../services/equipo/create/createEquipo.service";
import { Request, Response } from "express";

/**
 * Crea un nuevo equipo.
 * Ruta: POST /api/equipos
 */
export const crearEquipo = async (req: Request, res: Response): Promise<void> => {
  try {


    let urlLogoEquipo = '';
if (req.file) {
      console.log('📤 Subiendo logo a Cloudinary...');
      const resultado = await FirebaseStorageService.subirArchivo(
        req.file.path,
        'equipos/logos' // Carpeta en Cloudinary
      );
      urlLogoEquipo = resultado.url;
    } else {
      console.log('⚠️ No se subió archivo de logo, se dejará vacío o default');
    }
let datosEquipo = req.body.datos_equipo;

    if (typeof datosEquipo === 'string') {
        try {
            datosEquipo = JSON.parse(datosEquipo);
        } catch (e) {
            console.error('Error parseando datos_equipo, usando body plano o vacío');
            datosEquipo = {};
        }
    } else {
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
    const nuevoEquipo = await createEquipoService.crearEquipo({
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

  } catch (error: any) {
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

export const CrearEquipo = async (req: Request, res: Response): Promise<void> => {
  await crearEquipo(req, res);
};