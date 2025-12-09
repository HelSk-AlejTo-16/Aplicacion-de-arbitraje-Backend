"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GetCategoriaService = void 0;
const Categoria_1 = __importDefault(require("../../../models/BD/Categoria"));
class GetCategoriaService {
    // Obtener todas las categorías activas
    static async obtenerTodasCategorias() {
        try {
            return await Categoria_1.default.find({ activa: true }).sort({ orden: 1 });
        }
        catch (error) {
            throw new Error('Error al consultar las categorías en la BD');
        }
    }
    static async obtenerPorCodigo(codigo) {
        const categoria = await Categoria_1.default.findOne({
            'codigo_categoria': codigo.toUpperCase(),
        });
        if (!categoria) {
            throw new Error("No hay categoria con esa clave");
        }
        return categoria;
    }
}
exports.GetCategoriaService = GetCategoriaService;
