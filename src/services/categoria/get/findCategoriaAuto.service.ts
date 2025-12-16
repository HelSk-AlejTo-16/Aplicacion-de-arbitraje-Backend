import Categoria from "../../../models/BD/Categoria";

export class CategoriaAutoService {
    /**
     * Encuentra la categoría correcta automáticamente basándose en edad y género
     */
    static async encontrarCategoriaAuto(
        datos: any
    ): Promise<{ id_categoria: any; nombre_categoria: string } | null> {
        try {
            const fechaNacimiento = new Date(datos.datos_personales.fecha_nacimiento);
            const edad = this.calcularEdad(fechaNacimiento); 
            const genero = datos.datos_personales.genero;
            
            // Buscar categorías activas que cumplan con edad y género
            const categorias = await Categoria.find({
                activa: true,
                'configuracion_edad.edad_minima': { $lte: edad },
                'configuracion_edad.edad_maxima': { $gte: edad },
                $or: [
                    { genero: genero },
                    { genero: 'mixto' }
                ]
            }).sort({ orden: 1 }); // Ordenar por orden ascendente

            if (categorias.length === 0) {
                return null;
            }

            // Tomar la primera categoría que cumple (la de menor orden)
            const categoria = categorias[0];

            console.log(`✅ Categoría encontrada: ${categoria.nombre_categoria} (${categoria.codigo_categoria})`);

            return {
                id_categoria: categoria._id,
                nombre_categoria: categoria.nombre_categoria
            };
        } catch (error) {
            console.error('❌ Error buscando categoría automática:', error);
            return null;
        }
    }

    // 🆕 Agrega 'static' aquí
    static calcularEdad(fechaNacimiento: Date): number {
        const hoy = new Date();
        let edad = hoy.getFullYear() - fechaNacimiento.getFullYear();
        const mes = hoy.getMonth() - fechaNacimiento.getMonth();

        if (mes < 0 || (mes === 0 && hoy.getDate() < fechaNacimiento.getDate())) {
            edad--;
        }

        return edad;
    }
}