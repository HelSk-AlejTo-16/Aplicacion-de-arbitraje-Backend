/**
 * ============================================
 * SERVICIO: CATÁLOGO DE PREGUNTAS
 * ============================================
 * Gestión CRUD de preguntas de satisfacción
 */

import CatalogoPreguntasSatisfaccion, { 
    IPreguntaSatisfaccion, 
    IOpcionRespuesta 
} from '../../models/BD/Catalogopreguntassatisfaccion.model';

// ============================================
// INTERFACES DTO
// ============================================

interface ICrearPreguntaDTO {
    codigo: string;
    categoria: 'emocional' | 'incidentes' | 'ambiente' | 'desempeno' | 'apoyo' | 'general';
    texto_pregunta: string;
    descripcion?: string;
    tipo_respuesta?: 'escala' | 'si_no' | 'texto' | 'multiple';
    opciones_respuesta?: IOpcionRespuesta[];
    permite_comentario?: boolean;
    comentario_placeholder?: string;
    orden?: number;
    es_obligatoria?: boolean;
    genera_alerta?: boolean;
    umbral_alerta?: number;
    mensaje_alerta?: string;
    mostrar_si?: {
        pregunta_codigo: string;
        condicion: 'igual' | 'mayor' | 'menor' | 'diferente';
        valor: number | string;
    };
    creado_por?: string;
}

interface IFiltrosPreguntas {
    categoria?: string;
    activa?: boolean;
    tipo_respuesta?: string;
    es_obligatoria?: boolean;
}

// ============================================
// OPCIONES PREDETERMINADAS
// ============================================

const OPCIONES_ESCALA_DEFAULT: IOpcionRespuesta[] = [
    { valor: 1, etiqueta: 'Muy mal'},
    { valor: 2, etiqueta: 'Mal'},
    { valor: 3, etiqueta: 'Regular'},
    { valor: 4, etiqueta: 'Bien'},
    { valor: 5, etiqueta: 'Muy bien'}
];

const OPCIONES_SI_NO: IOpcionRespuesta[] = [
    { valor: 1, etiqueta: 'No', emoji: '❌' },
    { valor: 5, etiqueta: 'Sí', emoji: '✅' }
];

// ============================================
// SERVICIO
// ============================================

class CatalogoPreguntasService {

    /**
     * Crear una nueva pregunta
     */
    async crearPregunta(datos: ICrearPreguntaDTO): Promise<IPreguntaSatisfaccion> {
        const existente = await CatalogoPreguntasSatisfaccion.findOne({ 
            codigo: datos.codigo.toUpperCase() 
        });
        
        if (existente) {
            throw new Error(`Ya existe una pregunta con el código ${datos.codigo}`);
        }

        let opciones = datos.opciones_respuesta;
        if (!opciones || opciones.length === 0) {
            if (datos.tipo_respuesta === 'si_no') {
                opciones = OPCIONES_SI_NO;
            } else if (datos.tipo_respuesta === 'escala' || !datos.tipo_respuesta) {
                opciones = OPCIONES_ESCALA_DEFAULT;
            }
        }

        let orden = datos.orden;
        if (orden === undefined) {
            const ultimaPregunta = await CatalogoPreguntasSatisfaccion
                .findOne({ categoria: datos.categoria })
                .sort({ orden: -1 });
            orden = ultimaPregunta ? ultimaPregunta.orden + 1 : 1;
        }

        const nuevaPregunta = new CatalogoPreguntasSatisfaccion({
            ...datos,
            codigo: datos.codigo.toUpperCase(),
            opciones_respuesta: opciones,
            orden,
            activa: true,
            version: 1
        });

        await nuevaPregunta.save();
        return nuevaPregunta;
    }

    /**
     * Obtener todas las preguntas activas (para el formulario)
     */
    async obtenerPreguntasActivas(categoria?: string): Promise<any[]> {
        const filtro: any = { activa: true };
        if (categoria) {
            filtro.categoria = categoria;
        }

        return await CatalogoPreguntasSatisfaccion
            .find(filtro)
            .sort({ categoria: 1, orden: 1 });
    }

    /**
     * Obtener formulario completo organizado por categorías
     */
    async obtenerFormularioCompleto(): Promise<{
        categorias: {
            nombre: string;
            codigo: string;
            preguntas: any[];
        }[];
        total_preguntas: number;
        version: number;
    }> {
        const preguntas = await this.obtenerPreguntasActivas();
        
        const categoriasMap = new Map<string, any[]>();
        
        preguntas.forEach((p: any) => {
            const lista = categoriasMap.get(p.categoria) || [];
            lista.push(p);
            categoriasMap.set(p.categoria, lista);
        });

        const ordenCategorias = ['emocional', 'incidentes', 'ambiente', 'desempeno', 'apoyo', 'general'];
        const nombresCategorias: Record<string, string> = {
            emocional: '🧠 Estado Emocional',
            incidentes: '⚠️ Incidentes',
            ambiente: '🏟️ Ambiente del Partido',
            desempeno: '⚽ Desempeño Personal',
            apoyo: '🤝 Apoyo Recibido',
            general: '📋 General'
        };

        const categorias = ordenCategorias
            .filter(cat => categoriasMap.has(cat))
            .map(cat => ({
                nombre: nombresCategorias[cat] || cat,
                codigo: cat,
                preguntas: categoriasMap.get(cat)!
            }));

        const versionMax = preguntas.reduce((max: number, p: any) => Math.max(max, p.version || 1), 1);

        return {
            categorias,
            total_preguntas: preguntas.length,
            version: versionMax
        };
    }

    /**
     * Obtener pregunta por código
     */
    async obtenerPorCodigo(codigo: string): Promise<IPreguntaSatisfaccion | null> {
        return await CatalogoPreguntasSatisfaccion.findOne({ 
            codigo: codigo.toUpperCase() 
        });
    }

    /**
     * Actualizar una pregunta
     */
    async actualizarPregunta(
        codigo: string, 
        datos: Partial<ICrearPreguntaDTO>
    ): Promise<IPreguntaSatisfaccion | null> {
        const pregunta = await CatalogoPreguntasSatisfaccion.findOne({ 
            codigo: codigo.toUpperCase() 
        });

        if (!pregunta) {
            throw new Error(`Pregunta con código ${codigo} no encontrada`);
        }

        if (datos.texto_pregunta && datos.texto_pregunta !== pregunta.texto_pregunta) {
            pregunta.version += 1;
        }

        Object.assign(pregunta, datos);
        await pregunta.save();

        return pregunta;
    }

    /**
     * Desactivar pregunta (soft delete)
     */
    async desactivarPregunta(codigo: string): Promise<IPreguntaSatisfaccion | null> {
        return await CatalogoPreguntasSatisfaccion.findOneAndUpdate(
            { codigo: codigo.toUpperCase() },
            { activa: false },
            { new: true }
        );
    }

    /**
     * Reactivar pregunta
     */
    async activarPregunta(codigo: string): Promise<IPreguntaSatisfaccion | null> {
        return await CatalogoPreguntasSatisfaccion.findOneAndUpdate(
            { codigo: codigo.toUpperCase() },
            { activa: true },
            { new: true }
        );
    }

    /**
     * Reordenar preguntas de una categoría
     */
    async reordenarPreguntas(
        categoria: string, 
        codigos_ordenados: string[]
    ): Promise<void> {
        const operaciones = codigos_ordenados.map((codigo, index) => ({
            updateOne: {
                filter: { codigo: codigo.toUpperCase(), categoria },
                update: { orden: index + 1 }
            }
        }));

        await CatalogoPreguntasSatisfaccion.bulkWrite(operaciones);
    }

    /**
     * Listar todas las preguntas (admin)
     */
    async listarTodas(filtros: IFiltrosPreguntas = {}): Promise<any[]> {
        const query: any = {};
        
        if (filtros.categoria) query.categoria = filtros.categoria;
        if (filtros.activa !== undefined) query.activa = filtros.activa;
        if (filtros.tipo_respuesta) query.tipo_respuesta = filtros.tipo_respuesta;
        if (filtros.es_obligatoria !== undefined) query.es_obligatoria = filtros.es_obligatoria;

        return await CatalogoPreguntasSatisfaccion
            .find(query)
            .sort({ categoria: 1, orden: 1 });
    }

    /**
     * Obtener estadísticas del catálogo
     */
    async obtenerEstadisticas(): Promise<{
        total: number;
        activas: number;
        por_categoria: Record<string, number>;
        con_alertas: number;
    }> {
        const [total, activas, porCategoria, conAlertas] = await Promise.all([
            CatalogoPreguntasSatisfaccion.countDocuments(),
            CatalogoPreguntasSatisfaccion.countDocuments({ activa: true }),
            CatalogoPreguntasSatisfaccion.aggregate([
                { $match: { activa: true } },
                { $group: { _id: '$categoria', count: { $sum: 1 } } }
            ]),
            CatalogoPreguntasSatisfaccion.countDocuments({ genera_alerta: true, activa: true })
        ]);

        const categoriasCounts: Record<string, number> = {};
        porCategoria.forEach((c: any) => {
            categoriasCounts[c._id] = c.count;
        });

        return {
            total,
            activas,
            por_categoria: categoriasCounts,
            con_alertas: conAlertas
        };
    }

    /**
     * Seed de preguntas iniciales
     */
    async seedPreguntasIniciales(): Promise<{ creadas: number; existentes: number }> {
        const preguntasIniciales: ICrearPreguntaDTO[] = [
            // === EMOCIONAL ===
            {
                codigo: 'EMO-001',
                categoria: 'emocional',
                texto_pregunta: '¿Cómo te sentiste emocionalmente durante el partido?',
                descripcion: 'Evalúa tu estado emocional general durante los 90 minutos',
                tipo_respuesta: 'escala',
                orden: 1,
                es_obligatoria: true,
                genera_alerta: true,
                umbral_alerta: 2,
                mensaje_alerta: 'Árbitro reportó malestar emocional significativo'
            },
            {
                codigo: 'EMO-002',
                categoria: 'emocional',
                texto_pregunta: '¿Experimentaste estrés o ansiedad excesiva?',
                tipo_respuesta: 'escala',
                orden: 2,
                es_obligatoria: true,
                permite_comentario: true,
                comentario_placeholder: '¿Qué situación te generó más estrés?',
                genera_alerta: true,
                umbral_alerta: 2
            },
            {
                codigo: 'EMO-003',
                categoria: 'emocional',
                texto_pregunta: '¿Te sentiste seguro y confiado en tus decisiones?',
                tipo_respuesta: 'escala',
                orden: 3,
                es_obligatoria: true
            },
            {
                codigo: 'EMO-004',
                categoria: 'emocional',
                texto_pregunta: '¿Cómo calificas tu nivel de concentración durante el partido?',
                tipo_respuesta: 'escala',
                orden: 4,
                es_obligatoria: true
            },

            // === INCIDENTES ===
            {
                codigo: 'INC-001',
                categoria: 'incidentes',
                texto_pregunta: '¿Hubo algún incidente que te afectara emocionalmente?',
                tipo_respuesta: 'si_no',
                orden: 1,
                es_obligatoria: true,
                permite_comentario: true,
                comentario_placeholder: 'Describe brevemente el incidente'
            },
            {
                codigo: 'INC-002',
                categoria: 'incidentes',
                texto_pregunta: '¿Recibiste agresiones verbales de jugadores o cuerpo técnico?',
                tipo_respuesta: 'si_no',
                orden: 2,
                es_obligatoria: true,
                genera_alerta: true,
                umbral_alerta: 1,
                mensaje_alerta: 'Árbitro reportó agresiones verbales',
                permite_comentario: true
            },
            {
                codigo: 'INC-003',
                categoria: 'incidentes',
                texto_pregunta: '¿Recibiste agresiones verbales de la afición?',
                tipo_respuesta: 'si_no',
                orden: 3,
                es_obligatoria: true,
                permite_comentario: true
            },
            {
                codigo: 'INC-004',
                categoria: 'incidentes',
                texto_pregunta: '¿Te sentiste físicamente amenazado en algún momento?',
                tipo_respuesta: 'si_no',
                orden: 4,
                es_obligatoria: true,
                genera_alerta: true,
                umbral_alerta: 1,
                mensaje_alerta: 'URGENTE: Árbitro reportó amenaza física',
                permite_comentario: true,
                comentario_placeholder: 'Por favor describe la situación'
            },

            // === AMBIENTE ===
            {
                codigo: 'AMB-001',
                categoria: 'ambiente',
                texto_pregunta: '¿Cómo fue el ambiente general del partido?',
                tipo_respuesta: 'escala',
                orden: 1,
                es_obligatoria: true
            },
            {
                codigo: 'AMB-002',
                categoria: 'ambiente',
                texto_pregunta: '¿Cómo calificarías el respeto mostrado por los jugadores?',
                tipo_respuesta: 'escala',
                orden: 2,
                es_obligatoria: true
            },
            {
                codigo: 'AMB-003',
                categoria: 'ambiente',
                texto_pregunta: '¿Cómo calificarías el comportamiento del cuerpo técnico?',
                tipo_respuesta: 'escala',
                orden: 3,
                es_obligatoria: true
            },

            // === DESEMPEÑO ===
            {
                codigo: 'DES-001',
                categoria: 'desempeno',
                texto_pregunta: '¿Cómo evalúas tu desempeño general en este partido?',
                tipo_respuesta: 'escala',
                orden: 1,
                es_obligatoria: true
            },
            {
                codigo: 'DES-002',
                categoria: 'desempeno',
                texto_pregunta: '¿Hubo alguna decisión que te generara dudas?',
                tipo_respuesta: 'si_no',
                orden: 2,
                es_obligatoria: false,
                permite_comentario: true,
                comentario_placeholder: 'Describe la situación que te generó dudas'
            },

            // === APOYO ===
            {
                codigo: 'APO-001',
                categoria: 'apoyo',
                texto_pregunta: '¿Te sentiste apoyado por tus compañeros árbitros (si los hubo)?',
                tipo_respuesta: 'escala',
                orden: 1,
                es_obligatoria: false
            },
            {
                codigo: 'APO-002',
                categoria: 'apoyo',
                texto_pregunta: '¿Consideras que necesitas apoyo o seguimiento psicológico?',
                tipo_respuesta: 'si_no',
                orden: 2,
                es_obligatoria: true,
                genera_alerta: true,
                umbral_alerta: 1,
                mensaje_alerta: 'Árbitro solicita apoyo psicológico',
                permite_comentario: true,
                comentario_placeholder: '¿Qué tipo de apoyo necesitas?'
            },

            // === GENERAL ===
            {
                codigo: 'GEN-001',
                categoria: 'general',
                texto_pregunta: '¿Tienes algún comentario adicional sobre el partido?',
                tipo_respuesta: 'texto',
                orden: 1,
                es_obligatoria: false,
                permite_comentario: true
            }
        ];

        let creadas = 0;
        let existentes = 0;

        for (const pregunta of preguntasIniciales) {
            try {
                await this.crearPregunta(pregunta);
                creadas++;
            } catch (error: any) {
                if (error.message.includes('Ya existe')) {
                    existentes++;
                } else {
                    throw error;
                }
            }
        }

        return { creadas, existentes };
    }
}

export default new CatalogoPreguntasService();
