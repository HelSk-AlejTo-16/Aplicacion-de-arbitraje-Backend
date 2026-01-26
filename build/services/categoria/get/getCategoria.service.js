"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoriaService = void 0;
const Categoria_1 = __importDefault(require("../../../models/BD/Categoria"));
class CategoriaService {
    async obtenerPorId(id) {
        return await Categoria_1.default.findById(id);
    }
    async validarCategoriaActiva(id) {
        const categoria = await Categoria_1.default.findById(id);
        if (!categoria) {
            throw new Error('La categoría seleccionada no existe');
        }
        if (!categoria.activa) {
            throw new Error('La categoría seleccionada no está activa');
        }
        return categoria;
    }
    async validarParticipanteCategoria(id_categoria, edad, genero) {
        const errores = [];
        // 1. Verificar que existe y está activa
        let categoria;
        try {
            categoria = await this.validarCategoriaActiva(id_categoria);
        }
        catch (error) {
            return { valido: false, errores: [error.message] };
        }
        // 2. Validar edad usando el método del modelo ✅
        if (!categoria.puedeParticiparPorEdad(edad)) {
            errores.push(`La edad del participante (${edad} años) no corresponde con la categoría ` +
                `${categoria.nombre_categoria} (${categoria.configuracion_edad.descripcion_edad})`);
            // Agregar sugerencia
            const sugerencia = await this.sugerirCategoriaCorrecta(edad, genero);
            errores.push(sugerencia);
        }
        // 3. Validar género
        if (categoria.genero !== 'mixto' && categoria.genero !== genero) {
            errores.push(`El género del participante (${genero}) no corresponde con la categoría ` +
                `${categoria.nombre_categoria} (${categoria.genero})`);
        }
        if (errores.length > 0) {
            return { valido: false, errores };
        }
        return { valido: true, categoria };
    }
    async sugerirCategoriaCorrecta(edad, genero) {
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
    async listarActivas(filtros) {
        const query = { activa: true };
        if (filtros?.genero) {
            query.$or = [
                { genero: filtros.genero },
                { genero: 'mixto' }
            ];
        }
        return await Categoria_1.default.find(query).sort({ orden: 1 });
    }
    async buscarCategoriasApropiadas(edad, genero) {
        const filtro = {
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
        return await Categoria_1.default.find(filtro).sort({ orden: 1 });
    }
}
exports.CategoriaService = CategoriaService;
exports.default = new CategoriaService();
