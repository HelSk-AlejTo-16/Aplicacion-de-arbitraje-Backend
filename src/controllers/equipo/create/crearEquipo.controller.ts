import createEquipoService from "../../../services/equipo/create/createEquipo.service";
import { Request,Response } from "express";
/**
   * Crea un nuevo equipo.
   * Ruta: POST /api/equipos
*/

  export const crearEquipo = async(req: Request, res: Response): Promise<void> => {
    try {
      // 1. Extracción de datos (Body Parser)
      // No hace falta extraer uno por uno si tu DTO en el servicio coincide con el body,
      // pero por seguridad y claridad, podemos pasarlo directamente.
      const { 
        id_organizador, 
        id_entrenador, 
        nombre_equipo, 
        logo_equipo, 
        lugar_residencia,
        numero_licencia
      } = req.body;

      // 2. Validaciones básicas de entrada (antes de llamar al servicio)
      if (!id_organizador || !id_entrenador || !nombre_equipo) {
       res.status(400).json({
          ok: false,
          msg: 'Faltan datos obligatorios: id_organizador, id_entrenador o nombre_equipo.'
        });
        return;
      }

      // 3. Llamada al Servicio (Lógica de Negocio)
      const nuevoEquipo = await createEquipoService.crearEquipo({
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

    } catch (error: any) {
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
  }


// Exportamos una instancia para usarla directamente en las rutas
export const CrearEquipo = async (req: Request, res: Response): Promise<void> => {
    await crearEquipo(req, res);
};