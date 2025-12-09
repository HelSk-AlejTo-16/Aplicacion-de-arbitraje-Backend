import Categoria, { ICategoria } from "../../../models/BD/Categoria";

export class GetCategoriaService {
    // Obtener todas las categorías activas
    static async obtenerTodasCategorias(): Promise<ICategoria[]> {
        try {
            return await Categoria.find({ activa: true }).sort({ orden: 1 });
        } catch (error) {
            throw new Error('Error al consultar las categorías en la BD');
        }
        
    }

    static async obtenerPorCodigo(codigo: string): Promise<any> {
        const categoria = await Categoria.findOne({
            'codigo_categoria': codigo.toUpperCase(),
        })
        if (!categoria) {
            throw new Error("No hay categoria con esa clave")
        }
        return categoria;

    }
}




