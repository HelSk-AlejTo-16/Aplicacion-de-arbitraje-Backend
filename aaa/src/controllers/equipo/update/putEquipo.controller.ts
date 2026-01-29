import { Request, Response } from 'express';
import ActualizarEquipoService from '../../../services/equipo/update/updateEquipo.service';
import { FirebaseStorageService } from '../../../services/firebase/firebase.service';
import Equipo from '../../../models/BD/Equipo';

/**
 * Actualiza datos generales del equipo (logo, lugar_residencia)
 */
export const actualizarDatosEquipo = async (
  req: Request<{ identificador: string }>,
  res: Response
): Promise<void> => {
  try {
    const { identificador } = req.params;

    // 1. BUSCAR EL EQUIPO ACTUAL (Para poder borrar la foto vieja)
    const equipoActual = await Equipo.findById(identificador); 
    
    if (!equipoActual) {
       res.status(404).json({ success: false, message: 'Equipo no encontrado para actualización' });
       return;
    }

    // 2. PARSEAR EL BODY (Por si viene como string en form-data)
    let datosEquipoBody = req.body.datos_equipo;
    if (typeof datosEquipoBody === 'string') {
        try {
            datosEquipoBody = JSON.parse(datosEquipoBody);
        } catch (e) {
            datosEquipoBody = {};
        }
    } else {
        datosEquipoBody = datosEquipoBody || {};
    }

    // Extraemos variables finales
    const lugar_residencia = datosEquipoBody.lugar_residencia || req.body.lugar_residencia; // Soporte plano y anidado
    const estado = req.body.estado;
    let urlLogoFinal = equipoActual.logo_equipo; // Por defecto, se queda el que ya tenía

    // 3. LÓGICA DE CLOUDINARY
    if (req.file) {
        console.log('🔄 Detectada nueva imagen, actualizando logo...');

        // A) Borrar logo anterior si existe
        if (equipoActual.logo_equipo) {
            const publicIdViejo = FirebaseStorageService.obtenerPathDeUrl(equipoActual.logo_equipo);
            await FirebaseStorageService.eliminarArchivo(publicIdViejo);
        }

        // B) Subir nuevo logo
        const resultado = await FirebaseStorageService.subirArchivo(req.file.path, 'equipos/logos');
        urlLogoFinal = resultado.url;
    }

    // 4. VALIDACIÓN FLEXIBLE
    if (!lugar_residencia && !req.file && !estado) {
      res.status(400).json({
        success: false,
        message: 'Debe proporcionar al menos un campo para actualizar (lugar_residencia, logo o estado)'
      });
      return;
    }

    // 5. LLAMAR AL SERVICIO
    const equipo = await ActualizarEquipoService.actualizarDatosEquipo(identificador, {
      logo_equipo: urlLogoFinal,
      lugar_residencia, 
      estado
    });

    res.status(200).json({
      success: true,
      message: 'Equipo actualizado exitosamente',
      data: equipo
    });

  } catch (error: any) {
    console.error('Error al actualizar equipo:', error);

    if (error.message.includes('no encontrado')) {
      res.status(404).json({
        success: false,
        message: error.message
      });
      return;
    }

    if (error.message.includes('inactivo')) {
      res.status(400).json({
        success: false,
        message: error.message
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
