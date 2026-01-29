
import Categoria, { ICategoria } from "../../../models/BD/Categoria";

export class CategoriaService {
  
  
  async obtenerPorId(id: string): Promise<ICategoria | null> {
    return await Categoria.findById(id);
  }

  async validarCategoriaActiva(id: string): Promise<ICategoria> {
    const categoria = await Categoria.findById(id);
    
    if (!categoria) {
      throw new Error('La categoría seleccionada no existe');
    }

    if (!categoria.activa) {
      throw new Error('La categoría seleccionada no está activa');
    }

    return categoria;
  }

  async validarParticipanteCategoria(
    id_categoria: string, 
    edad: number, 
    genero: string
  ): Promise<{ valido: boolean; categoria?: ICategoria; errores?: string[] }> {
    
    const errores: string[] = [];

    // 1. Verificar que existe y está activa
    let categoria: ICategoria;
    try {
      categoria = await this.validarCategoriaActiva(id_categoria);
    } catch (error: any) {
      return { valido: false, errores: [error.message] };
    }

    // 2. Validar edad usando el método del modelo ✅
    if (!categoria.puedeParticiparPorEdad(edad)) {
      errores.push(
        `La edad del participante (${edad} años) no corresponde con la categoría ` +
        `${categoria.nombre_categoria} (${categoria.configuracion_edad.descripcion_edad})`
      );
      
      // Agregar sugerencia
      const sugerencia = await this.sugerirCategoriaCorrecta(edad, genero);
      errores.push(sugerencia);
    }

    // 3. Validar género
    if (categoria.genero !== 'mixto' && categoria.genero !== genero) {
      errores.push(
        `El género del participante (${genero}) no corresponde con la categoría ` +
        `${categoria.nombre_categoria} (${categoria.genero})`
      );
    }

    if (errores.length > 0) {
      return { valido: false, errores };
    }

    return { valido: true, categoria };
  }

  async sugerirCategoriaCorrecta(edad: number, genero: string): Promise<string> {
    // Usar el método estático del modelo ✅
    const categorias = await this.buscarCategoriasApropiadas(edad, genero);

    if (categorias.length === 0) {
      return `No se encontraron categorías disponibles para edad ${edad} años`;
    }

    const sugerencias = categorias
      .map(cat => `${cat.nombre_categoria} (${cat.configuracion_edad.descripcion_edad})`)
      .join(', ');

    return `Categorías sugeridas: ${sugerencias}`;
  }

  async listarActivas(filtros?: { genero?: string }): Promise<ICategoria[]> {
    const query: any = { activa: true };

    if (filtros?.genero) {
      query.$or = [
        { genero: filtros.genero },
        { genero: 'mixto' }
      ];
    }

    return await Categoria.find(query).sort({ orden: 1 });
  }

  async buscarCategoriasApropiadas(edad: number, genero: string): Promise<ICategoria[]> {
    const filtro: any = {
      activa: true,
      'configuracion_edad.edad_minima': { $lte: edad },
      'configuracion_edad.edad_maxima': { $gte: edad }
    };
    
    if (genero && genero !== 'mixto') {
      filtro.$or = [
        { genero: genero },
        { genero: 'mixto' }
      ];
    }
    
    return await Categoria.find(filtro).sort({ orden: 1 });
  }
}

export default new CategoriaService();





