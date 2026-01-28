"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// services/ligas/update/updateLigas.service.ts
const Liga_1 = __importDefault(require("../../../models/BD/Liga"));
const Equipo_1 = __importDefault(require("../../../models/BD/Equipo"));
const Cancha_1 = __importDefault(require("../../../models/BD/Cancha"));
const mongoose_1 = __importDefault(require("mongoose"));
const Categoria_1 = __importDefault(require("../../../models/BD/Categoria"));
const Usuario_model_1 = __importDefault(require("../../../models/BD/Usuario.model"));
class UpdateLigaService {
    /**
     * Agrega uno o varios equipos a una liga usando clave_organizacion
     */
    async agregarEquipos(ligaId, clavesEquipos) {
        const liga = await Liga_1.default.findById(ligaId);
        if (!liga) {
            throw new Error('Liga no encontrada');
        }
        // Verificar que los equipos existen y están activos
        const equipos = await Equipo_1.default.find({
            clave_organizacion: { $in: clavesEquipos },
            estado: 'activo'
        });
        console.log('🔍 Equipos encontrados en BD:', equipos.length);
        console.log('🔍 Claves buscadas:', clavesEquipos);
        if (equipos.length === 0) {
            throw new Error('No se encontraron equipos activos con las claves proporcionadas');
        }
        const clavesEncontradas = equipos.map(e => e.clave_organizacion);
        const clavesNoEncontradas = clavesEquipos.filter(c => !clavesEncontradas.includes(c));
        // Limpiar strings vacíos
        const equiposActuales = (liga.equipos_inscritos || [])
            .filter(clave => clave && clave.trim() !== '');
        console.log('✅ Equipos actuales después de limpiar:', equiposActuales);
        const equiposNuevos = clavesEncontradas.filter(clave => !equiposActuales.includes(clave));
        console.log('🆕 Equipos nuevos a agregar:', equiposNuevos);
        if (equiposNuevos.length === 0) {
            throw new Error('Todos los equipos ya están inscritos en la liga');
        }
        // Agregar los equipos
        liga.equipos_inscritos = [...equiposActuales, ...equiposNuevos];
        await liga.save();
        // ❌ QUITAR EL POPULATE - No funciona con strings
        // En su lugar, buscar los equipos manualmente
        const equiposInscritos = await Equipo_1.default.find({
            clave_organizacion: { $in: liga.equipos_inscritos }
        }).lean();
        return {
            liga: {
                ...liga.toObject(),
                equipos_detalle: equiposInscritos // Agregar los equipos como campo extra
            },
            equipos_agregados: equiposNuevos.length,
            equipos_no_encontrados: clavesNoEncontradas
        };
    }
    /**
     * Elimina un equipo de una liga
     */
    async eliminarEquipo(ligaId, claveEquipo) {
        const liga = await Liga_1.default.findById(ligaId);
        if (!liga) {
            throw new Error('Liga no encontrada');
        }
        const equiposActuales = liga.equipos_inscritos || [];
        const index = equiposActuales.indexOf(claveEquipo);
        if (index === -1) {
            throw new Error('El equipo no está inscrito en esta liga');
        }
        liga.equipos_inscritos = equiposActuales.filter(c => c !== claveEquipo);
        await liga.save();
        return liga;
    }
    /**
     * Obtiene los equipos inscritos en una liga con sus datos completos
     */
    async obtenerEquiposInscritos(ligaId) {
        const liga = await Liga_1.default.findById(ligaId);
        if (!liga) {
            throw new Error('Liga no encontrada');
        }
        const clavesEquipos = liga.equipos_inscritos || [];
        if (clavesEquipos.length === 0) {
            return [];
        }
        const equipos = await Equipo_1.default.find({
            clave_organizacion: { $in: clavesEquipos }
        }).lean();
        return equipos;
    }
    /**
      * Agrega UNA cancha a una liga (para interfaz móvil)
      */
    async agregarCancha(ligaId, canchaId) {
        const liga = await Liga_1.default.findById(ligaId);
        if (!liga) {
            throw new Error('Liga no encontrada');
        }
        // Validar que el ID sea válido
        if (!mongoose_1.default.Types.ObjectId.isValid(canchaId)) {
            throw new Error('ID de cancha inválido');
        }
        // Verificar que la cancha existe y está activa
        const cancha = await Cancha_1.default.findOne({
            _id: canchaId,
            estado: 'activa'
        }).populate('id_complejo');
        if (!cancha) {
            throw new Error('Cancha no encontrada o inactiva');
        }
        // Verificar si ya está agregada
        const canchaObjectId = new mongoose_1.default.Types.ObjectId(canchaId);
        const yaExiste = liga.canchas_previstas?.some(id => id.toString() === canchaObjectId.toString());
        if (yaExiste) {
            throw new Error('La cancha ya está agregada a esta liga');
        }
        // Agregar la cancha
        if (!liga.canchas_previstas) {
            liga.canchas_previstas = [];
        }
        liga.canchas_previstas.push(canchaObjectId);
        await liga.save();
        return {
            liga: liga.toObject(),
            cancha_agregada: cancha
        };
    }
    /**
     * Agrega VARIAS canchas a la vez (para panel admin)
     */
    async agregarCanchas(ligaId, canchasIds) {
        const liga = await Liga_1.default.findById(ligaId);
        if (!liga) {
            throw new Error('Liga no encontrada');
        }
        // Validar IDs
        const idsInvalidos = canchasIds.filter(id => !mongoose_1.default.Types.ObjectId.isValid(id));
        if (idsInvalidos.length > 0) {
            throw new Error(`IDs inválidos: ${idsInvalidos.join(', ')}`);
        }
        // Convertir a ObjectIds
        const objectIds = canchasIds.map(id => new mongoose_1.default.Types.ObjectId(id));
        // Verificar que las canchas existen y están activas
        const canchas = await Cancha_1.default.find({
            _id: { $in: objectIds },
            estado: 'activa'
        }).populate('id_complejo');
        if (canchas.length === 0) {
            throw new Error('No se encontraron canchas activas con los IDs proporcionados');
        }
        const idsEncontrados = canchas.map(c => c._id.toString());
        const idsNoEncontrados = canchasIds.filter(id => !idsEncontrados.includes(id));
        // Evitar duplicados
        const canchasActuales = liga.canchas_previstas || [];
        const canchasActualesStr = canchasActuales.map(id => id.toString());
        const canchasNuevas = objectIds.filter(id => !canchasActualesStr.includes(id.toString()));
        if (canchasNuevas.length === 0) {
            const canchasInscritas = await Cancha_1.default.find({
                _id: { $in: liga.canchas_previstas }
            }).populate('id_complejo').lean();
            return {
                liga: {
                    ...liga.toObject(),
                    canchas_detalle: canchasInscritas
                },
                canchas_agregadas: 0,
                canchas_ya_agregadas: idsEncontrados,
                canchas_no_encontradas: idsNoEncontrados
            };
        }
        // Agregar las canchas
        liga.canchas_previstas = [...canchasActuales, ...canchasNuevas];
        await liga.save();
        const canchasInscritas = await Cancha_1.default.find({
            _id: { $in: liga.canchas_previstas }
        }).populate('id_complejo').lean();
        return {
            liga: {
                ...liga.toObject(),
                canchas_detalle: canchasInscritas
            },
            canchas_agregadas: canchasNuevas.length,
            canchas_no_encontradas: idsNoEncontrados
        };
    }
    /**
     * Elimina una cancha de una liga
     */
    async eliminarCancha(ligaId, canchaId) {
        const liga = await Liga_1.default.findById(ligaId);
        if (!liga) {
            throw new Error('Liga no encontrada');
        }
        if (!mongoose_1.default.Types.ObjectId.isValid(canchaId)) {
            throw new Error('ID de cancha inválido');
        }
        const canchasActuales = liga.canchas_previstas || [];
        const index = canchasActuales.findIndex(id => id.toString() === canchaId);
        if (index === -1) {
            throw new Error('La cancha no está agregada a esta liga');
        }
        liga.canchas_previstas = canchasActuales.filter(id => id.toString() !== canchaId);
        await liga.save();
        return liga;
    }
    /**
     * Obtiene las canchas de una liga con sus datos completos
     */
    async obtenerCanchasLiga(ligaId) {
        const liga = await Liga_1.default.findById(ligaId);
        if (!liga) {
            throw new Error('Liga no encontrada');
        }
        const canchasIds = liga.canchas_previstas || [];
        if (canchasIds.length === 0) {
            return [];
        }
        const canchas = await Cancha_1.default.find({
            _id: { $in: canchasIds }
        })
            .populate('id_complejo')
            .lean();
        return canchas;
    }
    async agregarCategorias(ligaId, codigosCategorias) {
        const liga = await Liga_1.default.findById(ligaId);
        if (!liga) {
            throw new Error('Liga no encontrada');
        }
        // Buscar categorías por código y que estén activas
        const categorias = await Categoria_1.default.find({
            _id: { $in: codigosCategorias },
            activa: true
        });
        if (categorias.length === 0) {
            throw new Error('No se encontraron categorías activas con los códigos proporcionados');
        }
        const codigosEncontrados = categorias.map(c => c._id);
        const idsEncontrados = categorias.map(c => c._id);
        // Obtener las categorías actuales (como ObjectIds)
        const categoriasActuales = (liga.categorias_permitidas || [])
            .filter(id => id && id.toString().trim() !== '');
        // Convertir a strings para comparar
        const categoriasActualesStrings = categoriasActuales.map(id => id.toString());
        // Filtrar las nuevas categorías (las que no están ya en la liga)
        const categoriasNuevas = idsEncontrados.filter(categoriaId => !categoriasActualesStrings.includes(categoriaId.toString()));
        if (categoriasNuevas.length === 0) {
            throw new Error('Todas las categorías ya están permitidas en la liga');
        }
        // Agregar las nuevas categorías (ObjectIds)
        liga.categorias_permitidas = [...categoriasActuales, ...categoriasNuevas];
        await liga.save();
        // Obtener detalles de las categorías permitidas
        const categoriasPermitidas = await Categoria_1.default.find({
            _id: { $in: liga.categorias_permitidas }
        })
            .sort({ orden: 1 })
            .lean();
        return {
            liga: {
                ...liga.toObject(),
                categorias_detalle: categoriasPermitidas
            },
            categorias_agregadas: categoriasNuevas.length,
            codigos_categorias_agregadas: categorias
                .filter(c => categoriasNuevas.some(n => n.equals(c._id)))
                .map(c => c.codigo_categoria)
        };
    }
    async eliminarCategoria(ligaId, idCategoria) {
        const liga = await Liga_1.default.findById(ligaId);
        if (!liga) {
            throw new Error('Liga no encontrada');
        }
        // Convertir string a ObjectId
        const categoriaObjectId = new mongoose_1.default.Types.ObjectId(idCategoria);
        const categoriasActuales = liga.categorias_permitidas || [];
        // Buscar por ObjectId usando toString() para comparación
        const index = categoriasActuales.findIndex(categoriaId => categoriaId.toString() === categoriaObjectId.toString());
        if (index === -1) {
            throw new Error('La categoría no está permitida en esta liga');
        }
        // Filtrar comparando ObjectIds
        liga.categorias_permitidas = categoriasActuales.filter(categoriaId => !categoriaId.equals(categoriaObjectId));
        await liga.save();
        return liga;
    }
    async obtenerCategoriasPermitidas(ligaId) {
        const liga = await Liga_1.default.findById(ligaId);
        if (!liga) {
            throw new Error('Liga no encontrada');
        }
        const codigosCategorias = liga.categorias_permitidas || [];
        if (codigosCategorias.length === 0) {
            return [];
        }
        const categorias = await Categoria_1.default.find({
            codigo_categoria: { $in: codigosCategorias }
        })
            .sort({ orden: 1 })
            .lean();
        return categorias;
    }
    // Añade estos métodos a tu clase UpdateLigaService
    /**
     * Agrega uno o varios árbitros a una liga usando sus claves
     */
    async agregarArbitros(ligaId, clavesArbitros) {
        const liga = await Liga_1.default.findById(ligaId);
        if (!liga) {
            throw new Error('Liga no encontrada');
        }
        // Verificar que los árbitros existen y están activos en la BD
        // NOTA: Aquí asumo que tienes un modelo Usuario con tipo 'arbitro'
        const arbitros = await Usuario_model_1.default.find({
            tipo: 'arbitro',
            id_usuario: { $in: clavesArbitros },
            estado: 'activo'
        });
        console.log('🔍 Árbitros encontrados en BD:', arbitros.length);
        console.log('🔍 Claves buscadas:', clavesArbitros);
        if (arbitros.length === 0) {
            throw new Error('No se encontraron árbitros activos con las claves proporcionadas');
        }
        const clavesEncontradas = arbitros.map(a => a.id_usuario);
        const clavesNoEncontradas = clavesArbitros.filter(c => !clavesEncontradas.includes(c));
        // Limpiar strings vacíos en el array actual
        const arbitrosActuales = (liga.arbitros_inscritos || [])
            .filter(clave => clave && clave.trim() !== '');
        console.log('✅ Árbitros actuales después de limpiar:', arbitrosActuales);
        const arbitrosNuevos = clavesEncontradas.filter(clave => !arbitrosActuales.includes(clave));
        console.log('🆕 Árbitros nuevos a agregar:', arbitrosNuevos);
        if (arbitrosNuevos.length === 0) {
            const arbitrosDetalle = await Usuario_model_1.default.find({
                id_usuario: { $in: liga.arbitros_inscritos },
                tipo: 'arbitro'
            }).lean();
            return {
                liga: {
                    ...liga.toObject(),
                    arbitros_detalle: arbitrosDetalle
                },
                arbitros_agregados: 0,
                arbitros_ya_inscritos: clavesEncontradas,
                arbitros_no_encontrados: clavesNoEncontradas
            };
        }
        // Agregar los árbitros
        liga.arbitros_inscritos = [...arbitrosActuales, ...arbitrosNuevos];
        await liga.save();
        // Obtener detalles de los árbitros inscritos
        const arbitrosInscritos = await Usuario_model_1.default.find({
            clave_organizacion: { $in: liga.arbitros_inscritos },
            tipo: 'arbitro'
        }).lean();
        return {
            liga: {
                ...liga.toObject(),
                arbitros_detalle: arbitrosInscritos
            },
            arbitros_agregados: arbitrosNuevos.length,
            arbitros_no_encontrados: clavesNoEncontradas
        };
    }
    /**
     * Elimina un árbitro de una liga
     */
    async eliminarArbitro(ligaId, claveArbitro) {
        const liga = await Liga_1.default.findById(ligaId);
        if (!liga) {
            throw new Error('Liga no encontrada');
        }
        const arbitrosActuales = liga.arbitros_inscritos || [];
        // Limpiar el array primero
        const arbitrosLimpios = arbitrosActuales
            .filter(clave => clave && clave.trim() !== '');
        const index = arbitrosLimpios.indexOf(claveArbitro);
        if (index === -1) {
            throw new Error('El árbitro no está inscrito en esta liga');
        }
        // Eliminar el árbitro
        liga.arbitros_inscritos = arbitrosLimpios.filter(c => c !== claveArbitro);
        await liga.save();
        return liga;
    }
    /**
     * Obtiene los árbitros inscritos en una liga con sus datos completos
     */
    async obtenerArbitrosInscritos(ligaId) {
        const liga = await Liga_1.default.findById(ligaId);
        if (!liga) {
            throw new Error('Liga no encontrada');
        }
        const clavesArbitros = (liga.arbitros_inscritos || [])
            .filter(clave => clave && clave.trim() !== '');
        if (clavesArbitros.length === 0) {
            return [];
        }
        // Buscar los árbitros por sus claves
        const arbitros = await Usuario_model_1.default.find({
            tipo: 'arbitro',
            clave_organizacion: { $in: clavesArbitros }
        }).lean();
        return arbitros;
    }
}
exports.default = new UpdateLigaService();
