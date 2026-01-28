import { Request, Response } from 'express';
import LigaCreateService from '../../services/ligas/create/createLigas.service';
import getLigasService from '../../services/ligas/get/getLigas.service';
import updateLigasService from '../../services/ligas/update/updateLigas.service';
import getLigaComplementoService from '../../services/ligas/get/getComplementoLiga.service';
import Liga from '../../models/BD/Liga';
import mongoose from 'mongoose';

export class LigaController {
    // POST: Crear liga vacía
    static async crearLiga(req: Request, res: Response) {
        try {
            console.log(req.body);
            const data = await LigaCreateService.crearLiga(req.body);
            res.status(201).json({
                success: true,
                message: "Liga creada con éxito",
                data
            });

        } catch (error: any) {
            console.log(error.message);
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // GET: Listar ligas de un organizador
    static async listarPorOrganizador(req: Request, res: Response) {
        try {
            const { clave } = req.params;
            const data = await getLigasService.obtenerLigasPorOrganizador(clave);
            res.json({
                success: true,
                message: "Ligas recuperadas",
                data
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    // GET: Detalle completo de una liga
    static async detalleLiga(req: Request, res: Response) {
        try {
            const data = await getLigasService.obtenerDetalleLiga(req.params.id);
            if (!data) {
                return res.status(404).json({
                    success: false,
                    message: "Liga no encontrada",
                    data: null
                });
            }
            res.json({
                success: true,
                message: "Detalle de liga obtenido",
                data
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    // GET: Listar ligas por estado
    static async listarPorEstado(req: Request, res: Response) {
        try {
            const { estado } = req.params;
            const data = await getLigasService.obtenerLigasPorEstado(estado as any);
            res.json({
                success: true,
                message: `Ligas con estado '${estado}' recuperadas`,
                data
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    // GET: Listar ligas por temporada
    static async listarPorTemporada(req: Request, res: Response) {
        try {
            const { temporada } = req.params;
            const data = await getLigasService.obtenerLigasPorTemporada(temporada);
            res.json({
                success: true,
                message: `Ligas de temporada '${temporada}' recuperadas`,
                data
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    // GET: Listar todas las ligas (con paginación opcional)
    static async listarTodas(req: Request, res: Response) {
        try {
            const limite = req.query.limite ? parseInt(req.query.limite as string) : undefined;
            const pagina = req.query.pagina ? parseInt(req.query.pagina as string) : undefined;

            const data = await getLigasService.obtenerTodasLasLigas(limite, pagina);
            res.json({
                success: true,
                message: "Todas las ligas recuperadas",
                data
            });
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    static async agregarEquipos(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { equipos } = req.body; // Array de clave_organizacion

            if (!Array.isArray(equipos) || equipos.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Debe proporcionar un array de claves de equipos (clave_organizacion)",
                    data: null
                });
            }

            const data = await updateLigasService.agregarEquipos(id, equipos);

            res.json({
                success: true,
                message: `${data.equipos_agregados} equipo(s) agregado(s) correctamente`,
                data: data.liga,
                equipos_no_encontrados: data.equipos_no_encontrados.length > 0
                    ? data.equipos_no_encontrados
                    : undefined
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    // DELETE: Eliminar un equipo de una liga
    static async eliminarEquipo(req: Request, res: Response) {
        try {
            const { id, claveEquipo } = req.params;
            const data = await updateLigasService.eliminarEquipo(id, claveEquipo);

            res.json({
                success: true,
                message: "Equipo eliminado de la liga correctamente",
                data
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    static async eliminarEquipoArray(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { equipos } = req.body;

            for (const equipo of equipos) {
                await updateLigasService.eliminarEquipo(id, equipo);
            }
            const data = await getLigasService.obtenerDetalleLiga(id);

            res.json({
                success: true,
                message: "Equipo eliminado de la liga correctamente",
                data: data
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    // GET: Obtener equipos inscritos en una liga
    static async obtenerEquiposInscritos(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const data = await updateLigasService.obtenerEquiposInscritos(id);

            res.json({
                success: true,
                message: "Equipos obtenidos correctamente",
                data
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    static async debugLiga(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const liga = await Liga.findById(id).lean();

            res.json({
                success: true,
                data: {
                    _id: liga?._id,
                    nombre_liga: liga?.nombre_liga,
                    equipos_inscritos: liga?.equipos_inscritos,
                    equipos_type: typeof liga?.equipos_inscritos,
                    equipos_length: liga?.equipos_inscritos?.length,
                    equipos_is_array: Array.isArray(liga?.equipos_inscritos)
                }
            });
        } catch (error: any) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
    static async agregarCancha(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { cancha_id } = req.body; // ID de MongoDB

            if (!cancha_id || typeof cancha_id !== 'string') {
                return res.status(400).json({
                    success: false,
                    message: "Debe proporcionar el ID de la cancha",
                    data: null
                });
            }

            const data = await updateLigasService.agregarCancha(id, cancha_id);

            res.json({
                success: true,
                message: "Cancha agregada correctamente",
                data
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    // PUT: Agregar VARIAS canchas (para admin web) 💻
    static async agregarCanchas(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { canchas } = req.body; // Array de IDs de MongoDB

            if (!Array.isArray(canchas) || canchas.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Debe proporcionar un array de IDs de canchas",
                    data: null
                });
            }

            const data = await updateLigasService.agregarCanchas(id, canchas);

            res.json({
                success: true,
                message: `${data.canchas_agregadas} cancha(s) agregada(s) correctamente`,
                data: data.liga,
                canchas_ya_agregadas: data.canchas_ya_agregadas,
                canchas_no_encontradas: data.canchas_no_encontradas?.length > 0
                    ? data.canchas_no_encontradas
                    : undefined
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    // DELETE: Eliminar una cancha
    static async eliminarCancha(req: Request, res: Response) {
        try {
            const { id, canchaId } = req.params;
            const data = await updateLigasService.eliminarCancha(id, canchaId);

            res.json({
                success: true,
                message: "Cancha eliminada de la liga correctamente",
                data
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    // GET: Obtener canchas de una liga
    static async obtenerCanchasLiga(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const data = await updateLigasService.obtenerCanchasLiga(id);

            res.json({
                success: true,
                message: "Canchas obtenidas correctamente",
                data
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
    // GET: Obtener detalles completos de una liga (categorías con equipos, árbitros, canchas)

    static async detalleComplementosLiga(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const data = await getLigaComplementoService.obtenerDetalleComplementosLiga(id);
            console.log(data.data.categorias);

            res.json(data); // Ya incluye la estructura IRespuestaGenerada
        } catch (error: any) {
            res.status(500).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    static async agregarCategorias(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { categorias } = req.body;
            console.log(categorias);

            if (!Array.isArray(categorias) || categorias.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Debe proporcionar un array de códigos de categorías",
                    data: null
                });
            }

            const data = await updateLigasService.agregarCategorias(id, categorias);

            res.json({
                success: true,
                message: `${data.categorias_agregadas} categoría(s) agregada(s) correctamente`,
                data: data.liga,
                codigos_agregados: data.codigos_categorias_agregadas
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    static async eliminarCategoria(req: Request, res: Response) {
        try {
            const { id, idCategoria } = req.params;

            // Validar que el ID sea válido
            if (!mongoose.Types.ObjectId.isValid(idCategoria)) {
                return res.status(400).json({
                    success: false,
                    message: "ID de categoría inválido",
                    data: null
                });
            }

            const data = await updateLigasService.eliminarCategoria(id, idCategoria);

            res.json({
                success: true,
                message: "Categoría eliminada de la liga correctamente",
                data
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    static async obtenerCategoriasPermitidas(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const data = await updateLigasService.obtenerCategoriasPermitidas(id);

            res.json({
                success: true,
                message: "Categorías obtenidas correctamente",
                data
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    static async eliminarCategoriasArray(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { categorias } = req.body;

            if (!Array.isArray(categorias) || categorias.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Debe proporcionar un array de IDs de categorías",
                    data: null
                });
            }

            // Validar que todos los IDs sean válidos
            const idsInvalidos = categorias.filter(id => !mongoose.Types.ObjectId.isValid(id));
            if (idsInvalidos.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: `IDs inválidos: ${idsInvalidos.join(', ')}`,
                    data: null
                });
            }

            // Eliminar cada categoría
            for (const categoriaId of categorias) {
                await updateLigasService.eliminarCategoria(id, categoriaId);
            }

            const ligaActualizada = await getLigasService.obtenerDetalleLiga(id);

            res.json({
                success: true,
                message: "Categorías eliminadas de la liga correctamente",
                data: ligaActualizada
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    // Añade estos métodos a tu clase LigaController

    // POST: Agregar árbitros a una liga
    static async agregarArbitros(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { arbitros } = req.body; // Array de clave_organizacion de árbitros

            if (!Array.isArray(arbitros) || arbitros.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Debe proporcionar un array de claves de árbitros (clave_organizacion)",
                    data: null
                });
            }

            const data = await updateLigasService.agregarArbitros(id, arbitros);

            res.json({
                success: true,
                message: `${data.arbitros_agregados} árbitro(s) agregado(s) correctamente`,
                data: data.liga,
                arbitros_no_encontrados: data.arbitros_no_encontrados?.length > 0
                    ? data.arbitros_no_encontrados
                    : undefined,
                arbitros_ya_inscritos: data.arbitros_ya_inscritos && data.arbitros_ya_inscritos.length > 0
                    ? data.arbitros_ya_inscritos
                    : undefined
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    // DELETE: Eliminar un árbitro de una liga
    static async eliminarArbitro(req: Request, res: Response) {
        try {
            const { id, claveArbitro } = req.params;
            const data = await updateLigasService.eliminarArbitro(id, claveArbitro);

            res.json({
                success: true,
                message: "Árbitro eliminado de la liga correctamente",
                data
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    // DELETE: Eliminar múltiples árbitros de una liga
    static async eliminarArbitrosArray(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { arbitros } = req.body;

            if (!Array.isArray(arbitros) || arbitros.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Debe proporcionar un array de claves de árbitros",
                    data: null
                });
            }

            for (const arbitroClave of arbitros) {
                await updateLigasService.eliminarArbitro(id, arbitroClave);
            }

            const ligaActualizada = await getLigasService.obtenerDetalleLiga(id);

            res.json({
                success: true,
                message: "Árbitros eliminados de la liga correctamente",
                data: ligaActualizada
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }

    // GET: Obtener árbitros inscritos en una liga
    static async obtenerArbitrosInscritos(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const data = await updateLigasService.obtenerArbitrosInscritos(id);

            res.json({
                success: true,
                message: "Árbitros obtenidos correctamente",
                data
            });
        } catch (error: any) {
            res.status(400).json({
                success: false,
                message: error.message,
                data: null
            });
        }
    }
}
