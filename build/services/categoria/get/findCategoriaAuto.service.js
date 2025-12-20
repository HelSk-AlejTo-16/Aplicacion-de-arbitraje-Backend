"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoriaAutoService = void 0;
const Categoria_1 = __importDefault(require("../../../models/BD/Categoria"));
class CategoriaAutoService {
    /**
     * Encuentra la categoría correcta automáticamente basándose en edad y género
     */
    static async encontrarCategoriaAuto(datos) {
        try {
            const fechaNacimiento = new Date(datos.datos_personales.fecha_nacimiento);
            const edad = this.calcularEdad(fechaNacimiento);
            // ✅ CORRECCIÓN: Normalizar género correctamente
            const sexo = datos.datos_personales.sexo; // 'H', 'M', o 'F'
            let generoParaBusqueda;
            if (sexo === 'H') {
                generoParaBusqueda = 'masculino';
            }
            else if (sexo === 'M' || sexo === 'F') {
                generoParaBusqueda = 'femenino';
            }
            else {
                // Fallback por si acaso
                generoParaBusqueda = 'masculino';
            }
            console.log('🔍 Buscando categoría automática con:', { edad, sexo, generoParaBusqueda });
            // Buscar categorías activas que cumplan con edad y género
            const categorias = await Categoria_1.default.find({
                activa: true,
                'configuracion_edad.edad_minima': { $lte: edad },
                'configuracion_edad.edad_maxima': { $gte: edad },
                $or: [
                    { genero: generoParaBusqueda },
                    { genero: 'mixto' }
                ]
            }).sort({ orden: 1 });
            // ✅ CORRECCIÓN: Sintaxis del console.log
            console.log(`📊 Categorías encontradas: ${categorias.length}`);
            if (categorias.length === 0) {
                console.log('⚠️ No se encontró categoría automática para:', { edad, generoParaBusqueda });
                // 🎯 FALLBACK: Si no encuentra automáticamente, usar la que viene en datos.categoria
                if (datos.categoria?.id_categoria) {
                    console.log('📝 Usando categoría proporcionada manualmente');
                    return {
                        id_categoria: datos.categoria.id_categoria,
                        nombre_categoria: datos.categoria.nombre_categoria || ''
                    };
                }
                return null;
            }
            // Tomar la primera categoría que cumple (la de menor orden)
            const categoria = categorias[0];
            console.log(`✅ Categoría encontrada: ${categoria.nombre_categoria} (${categoria.codigo_categoria})`);
            return {
                id_categoria: categoria._id,
                nombre_categoria: categoria.nombre_categoria
            };
        }
        catch (error) {
            console.error('❌ Error buscando categoría automática:', error);
            // 🎯 FALLBACK en caso de error
            if (datos.categoria?.id_categoria) {
                return {
                    id_categoria: datos.categoria.id_categoria,
                    nombre_categoria: datos.categoria.nombre_categoria || ''
                };
            }
            return null;
        }
    }
    // 🆕 Agrega 'static' aquí
    static calcularEdad(fechaNacimiento) {
        const hoy = new Date();
        let edad = hoy.getFullYear() - fechaNacimiento.getFullYear();
        const mes = hoy.getMonth() - fechaNacimiento.getMonth();
        if (mes < 0 || (mes === 0 && hoy.getDate() < fechaNacimiento.getDate())) {
            edad--;
        }
        return edad;
    }
}
exports.CategoriaAutoService = CategoriaAutoService;
