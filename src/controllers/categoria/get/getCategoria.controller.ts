import { Request, Response } from 'express';
import { GetCategoriaService } from '../../../services/categoria/get/getCategoria.service';

export const obtenerTodasCategorias = async(
    req:Request,
    res:Response
): Promise<void> => {
 try {
        const categorias = await GetCategoriaService.obtenerTodasCategorias();

        res.status(200).json({
            success: true,
            message: 'categorias obtenidos exitosamente',
            data: categorias
        });
    } catch (error: any) {
        console.error('Error al obtener Categorias:', error);

        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }

};

export const obtenerPorCodigo = async (
    req: Request<{ codigo: string }>, 
    res: Response
): Promise<void> => {
    try {
      
        const { codigo } = req.params;

        const categoria = await GetCategoriaService.obtenerPorCodigo(codigo);

        res.status(200).json({
            success: true,
            message: 'Categoría obtenida exitosamente',
            data: categoria
        });

    } catch (error: any) {
       
        if (error.message === "No hay categoria con esa clave") {
             res.status(404).json({
                success: false,
                message: error.message
            });
            return;
        }

        console.error('Error al obtener Categorias:', error);
        res.status(500).json({
            success: false,
            message: 'Error interno del servidor',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
}