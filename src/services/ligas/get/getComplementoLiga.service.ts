import Cancha, { ICancha } from "../../../models/BD/Cancha";
import Categoria, { ICategoria } from "../../../models/BD/Categoria";
import Liga, { ILiga } from "../../../models/BD/Liga";
import UsuarioModel, { IUsuario } from "../../../models/BD/Usuario.model";
import { Types } from "mongoose";
import EquiposCategoriaService from "../jornadas/equiposCategoria.service";
import { IArbitroReducido, ICanchaReducida, ICategoriaConEquiposReducida, IRespuestaGenerada } from "../../../models/types/liga/complementoLiga.types";

// Interfaces reducidas (definirlas arriba o importarlas)

class GetLigaComplementoService {

    async obtenerDetalleComplementosLiga(id: string): Promise<IRespuestaGenerada> {
        try {
            const errores: Array<{ tipo: string, mensaje: string, datos: any }> = [];

            // 1. Buscar solo los campos necesarios de la liga
            const liga = await Liga.findById(id, {
                categorias_permitidas: 1,
                equipos_inscritos: 1,
                arbitros_inscritos: 1,
                canchas_previstas: 1,
                nombre_liga: 1,
                estado: 1
            });

            if (!liga) {
                return this.crearRespuestaError("NO_ENCONTRADO", "Liga no encontrada", { id });
            }

            // 2. Obtener datos en paralelo
            const [categoriasConEquipos, arbitrosReducidos, canchasReducidas] = await Promise.all([
                this.obtenerCategoriasConEquiposReducidos(liga).catch(error => {
                    errores.push({
                        tipo: "EQUIPOS",
                        mensaje: "Error obteniendo equipos por categoría",
                        datos: { error: error.message }
                    });
                    return [];
                }),
                this.obtenerArbitrosReducidos(liga.arbitros_inscritos).catch(error => {
                    errores.push({
                        tipo: "ARBITROS",
                        mensaje: "Error obteniendo árbitros",
                        datos: { error: error.message }
                    });
                    return [];
                }),
                this.obtenerCanchasReducidas(liga.canchas_previstas || []).catch(error => {
                    errores.push({
                        tipo: "CANCHAS",
                        mensaje: "Error obteniendo canchas",
                        datos: { error: error.message }
                    });
                    return [];
                })
            ]);

            // 3. Construir respuesta
            console.log(errores);
            return {
                success: errores.length === 0,
                data: {
                    categorias: categoriasConEquipos,
                    arbitros: arbitrosReducidos,
                    canchas: canchasReducidas,
                    info_liga: { // Info básica de la liga
                        _id: liga._id,
                        nombre_liga: liga.nombre_liga,
                        estado: liga.estado
                    }
                },
                message: errores.length === 0
                    ? "Datos complementarios obtenidos exitosamente"
                    : "Datos obtenidos con algunos errores",
                errores
            };

        } catch (error: any) {
            console.error('Error en obtenerDetalleComplementosLiga:', error);
            return this.crearRespuestaError("SISTEMA", error.message || "Error interno", {});
        }
    }

    /**
     * Obtiene arbitros con datos reducidos
     */
    private async obtenerArbitrosReducidos(arbitrosIds: string[]): Promise<IArbitroReducido[]> {
        if (!arbitrosIds.length) return [];

        const arbitros = await UsuarioModel.find(
            {
                id_usuario: { $in: arbitrosIds },
                tipo: 'arbitro',
                estado: 'activo'
            },
            {
                id_usuario: 1,
                'datos_personales.nombre': 1,
                'datos_personales.apellido_p': 1,
                'datos_personales.apellido_m': 1,
                'datos_especificos.numero_licencia': 1,
                'datos_especificos.especializaciones': 1,
                'datos_especificos.nivel': 1
            }
        ).lean();

        return arbitros.map(arbitro => ({
            _id: arbitro._id,
            id_usuario: arbitro.id_usuario,
            nombre_completo: `${arbitro.datos_personales?.nombre || ''} ${arbitro.datos_personales?.apellido_p || ''} ${arbitro.datos_personales?.apellido_m || ''}`.trim(),
            datos_especificos: {
                numero_licencia: arbitro.datos_especificos?.numero_licencia || '',
                especializaciones: arbitro.datos_especificos?.especializaciones || [],
                nivel: arbitro.datos_especificos?.nivel || ''
            }
        }));
    }

    /**
     * Obtiene canchas con datos reducidos
     */
    private async obtenerCanchasReducidas(canchasIds: Types.ObjectId[]): Promise<ICanchaReducida[]> {
        if (!canchasIds.length) return [];

        const canchas = await Cancha.find(
            {
                _id: { $in: canchasIds },
                estado: 'activa'
            },
            {
                numero_cancha: 1,
                deporte: 1,
                material: 1,
                'caracteristicas.medidas': 1,
                'caracteristicas.techada': 1,
                'caracteristicas.iluminacion': 1,
                capacidad_espectadores: 1,
                precio_por_turno: 1,
                id_complejo: 1
            }
        ).populate({
            path: 'id_complejo',
            select: 'nombre direccion servicios contacto horarios',
            model: 'Complejo' // Especifica el modelo si es necesario
        });

        return canchas.map(cancha => {
            // Manejo seguro del complejo (puede ser null o no estar poblado)
            const complejoNombre = cancha.id_complejo && typeof cancha.id_complejo === 'object'
                ? (cancha.id_complejo as any).nombre
                : 'Complejo no disponible';

            return {
                _id: cancha._id,
                numero_cancha: cancha.numero_cancha,
                deporte: cancha.deporte,
                material: cancha.material,
                caracteristicas: {
                    medidas: cancha.caracteristicas?.medidas || '',
                    techada: cancha.caracteristicas?.techada || false,
                    iluminacion: cancha.caracteristicas?.iluminacion || false
                },
                precio_por_turno: cancha.precio_por_turno,
                complejo: complejoNombre
            };
        });
    }
    /**
     * Obtiene categorías con equipos reducidos
     */
    private async obtenerCategoriasConEquiposReducidos(liga: ILiga): Promise<ICategoriaConEquiposReducida[]> {
        if (!liga.categorias_permitidas?.length) return [];

        // Obtener información básica de categorías
        const categorias = await Categoria.find(
            { _id: { $in: liga.categorias_permitidas } },
            { nombre_categoria: 1, codigo_categoria: 1 }
        ).lean();

        // Obtener equipos por categoría en paralelo
        const promesasEquipos = categorias.map(async (categoria) => {
            try {
                const equipos = await EquiposCategoriaService.obtenerEquiposReducidosPorCategoriaEnLiga(
                    categoria._id.toString(),
                    liga.equipos_inscritos || [],
                    1
                );

                return {
                    _id: categoria._id,
                    nombre_categoria: categoria.nombre_categoria,
                    codigo_categoria: categoria.codigo_categoria,
                    equipos
                };
            } catch (error) {
                console.warn(`Error obteniendo equipos para categoría ${categoria.nombre_categoria}:`, error);
                return {
                    _id: categoria._id,
                    nombre_categoria: categoria.nombre_categoria,
                    codigo_categoria: categoria.codigo_categoria,
                    equipos: []
                };
            }
        });

        return await Promise.all(promesasEquipos);
    }

    /**
     * Crea una respuesta de error estandarizada
     */
    private crearRespuestaError(tipo: string, mensaje: string, datos: any): IRespuestaGenerada {
        return {
            success: false,
            data: {
                categorias: [],
                canchas: [],
                arbitros: [],
                info_liga: null
            },
            message: "Error en la solicitud",
            errores: [{ tipo, mensaje, datos }]
        };
    }
}

export default new GetLigaComplementoService();