/**
 * ============================================
 * SERVICIO: FORMULARIOS DE SATISFACCIÓN
 * ============================================
 * Gestión completa de formularios post-partido
 * para árbitros - Evaluación psicológica
 */

import { Types } from 'mongoose';
import FormularioSatisfaccionArbitro, { 
    IFormularioSatisfaccionArbitro,
    IRespuestaIndividual,
    IMetricasFormulario
} from '../../models/BD/Formulariosatisfaccionarbitro.model';
import CatalogoPreguntasSatisfaccion from '../../models/BD/Catalogopreguntassatisfaccion.model';
import Partido from '../../models/BD/Partido';

// ============================================
// INTERFACES DTO
// ============================================

interface ICrearFormularioDTO {
    id_partido: string;
    id_arbitro: string;
    rol_arbitro?: 'principal' | 'asistente' | 'cuarto_arbitro';
}

interface IRespuestaDTO {
    pregunta_codigo: string;
    valor: number | string | boolean;
    comentario?: string;
}

interface IEnviarRespuestasDTO {
    id_formulario: string;
    respuestas: IRespuestaDTO[];
    dispositivo?: string;
}

interface IFiltrosFormularios {
    id_arbitro?: string;
    id_liga?: string;
    estado?: 'pendiente' | 'en_progreso' | 'completado' | 'expirado';
    requiere_seguimiento?: boolean;
    fecha_desde?: Date;
    fecha_hasta?: Date;
}

interface IPaginacion {
    pagina: number;
    limite: number;
}

// ============================================
// SERVICIO
// ============================================

class FormularioSatisfaccionService {

    /**
     * Crear formulario al finalizar un partido
     */
    async crearFormulario(datos: ICrearFormularioDTO): Promise<IFormularioSatisfaccionArbitro> {
        const existente = await FormularioSatisfaccionArbitro.findOne({
            id_partido: datos.id_partido,
            id_arbitro: datos.id_arbitro
        });

        if (existente) {
            throw new Error('Ya existe un formulario para este árbitro y partido');
        }

        const partido: any = await Partido.findById(datos.id_partido);
        if (!partido) {
            throw new Error('Partido no encontrado');
        }

        const expiraEn = new Date();
        expiraEn.setHours(expiraEn.getHours() + 48);

        const totalPreguntas = await CatalogoPreguntasSatisfaccion.countDocuments({ 
            activa: true,
            es_obligatoria: true 
        });

        const nuevoFormulario = new FormularioSatisfaccionArbitro({
            id_partido: datos.id_partido,
            id_arbitro: datos.id_arbitro,
            id_liga: partido.id_liga,
            contexto_partido: {
                codigo_partido: partido.codigo_unico,
                equipos: {
                    local: partido.equipos?.local?.nombre || 'Local',
                    visitante: partido.equipos?.visitante?.nombre || 'Visitante'
                },
                resultado: {
                    goles_local: partido.resultado?.goles_local || 0,
                    goles_visitante: partido.resultado?.goles_visitante || 0
                },
                fecha_partido: partido.horarios?.real?.inicio || partido.horarios?.programado?.fecha || new Date(),
                rol_arbitro: datos.rol_arbitro || 'principal'
            },
            respuestas: [],
            metricas: {
                total_preguntas: totalPreguntas,
                preguntas_respondidas: 0
            },
            estado: 'pendiente',
            expira_en: expiraEn,
            version_formulario: 1
        });

        await nuevoFormulario.save();
        return nuevoFormulario;
    }

    /**
     * Crear formularios para todos los árbitros de un partido
     */
    async crearFormulariosPartido(id_partido: string): Promise<{
        creados: number;
        formularios: IFormularioSatisfaccionArbitro[];
    }> {
        const partido: any = await Partido.findById(id_partido);
        if (!partido) {
            throw new Error('Partido no encontrado');
        }

        const formularios: IFormularioSatisfaccionArbitro[] = [];

        if (partido.arbitraje?.id_arbitro_principal) {
            try {
                const form = await this.crearFormulario({
                    id_partido,
                    id_arbitro: partido.arbitraje.id_arbitro_principal.toString(),
                    rol_arbitro: 'principal'
                });
                formularios.push(form);
            } catch (e) {
                // Ya existe, ignorar
            }
        }

        if (partido.arbitraje?.arbitros_asistentes) {
            for (const asistente of partido.arbitraje.arbitros_asistentes) {
                try {
                    const form = await this.crearFormulario({
                        id_partido,
                        id_arbitro: asistente.toString(),
                        rol_arbitro: 'asistente'
                    });
                    formularios.push(form);
                } catch (e) {
                    // Ya existe, ignorar
                }
            }
        }

        return {
            creados: formularios.length,
            formularios
        };
    }

    /**
     * Obtener formulario con preguntas para responder
     */
    async obtenerFormularioParaResponder(id_formulario: string): Promise<{
        formulario: IFormularioSatisfaccionArbitro;
        preguntas: {
            categorias: {
                nombre: string;
                codigo: string;
                preguntas: any[];
            }[];
            total: number;
        };
        respuestas_previas: IRespuestaIndividual[];
    }> {
        const formulario = await FormularioSatisfaccionArbitro.findById(id_formulario);
        
        if (!formulario) {
            throw new Error('Formulario no encontrado');
        }

        if (new Date() > formulario.expira_en && formulario.estado !== 'completado') {
            formulario.estado = 'expirado';
            await formulario.save();
            throw new Error('El formulario ha expirado');
        }

        const preguntas = await CatalogoPreguntasSatisfaccion
            .find({ activa: true })
            .sort({ categoria: 1, orden: 1 });

        const categoriasMap = new Map<string, any[]>();
        preguntas.forEach((p: any) => {
            const lista = categoriasMap.get(p.categoria) || [];
            lista.push(p);
            categoriasMap.set(p.categoria, lista);
        });

        const nombresCategorias: Record<string, string> = {
            emocional: '🧠 Estado Emocional',
            incidentes: '⚠️ Incidentes',
            ambiente: '🏟️ Ambiente del Partido',
            desempeno: '⚽ Desempeño Personal',
            apoyo: '🤝 Apoyo Recibido',
            general: '📋 General'
        };

        const ordenCategorias = ['emocional', 'incidentes', 'ambiente', 'desempeno', 'apoyo', 'general'];
        const categorias = ordenCategorias
            .filter(cat => categoriasMap.has(cat))
            .map(cat => ({
                nombre: nombresCategorias[cat] || cat,
                codigo: cat,
                preguntas: categoriasMap.get(cat)!
            }));

        return {
            formulario,
            preguntas: {
                categorias,
                total: preguntas.length
            },
            respuestas_previas: formulario.respuestas
        };
    }

    /**
     * Guardar respuestas (parcial o completo)
     */
    async guardarRespuestas(datos: IEnviarRespuestasDTO): Promise<{
        formulario: IFormularioSatisfaccionArbitro;
        alertas: string[];
        completado: boolean;
    }> {
        const formulario = await FormularioSatisfaccionArbitro.findById(datos.id_formulario);
        
        if (!formulario) {
            throw new Error('Formulario no encontrado');
        }

        if (formulario.estado === 'completado') {
            throw new Error('El formulario ya fue completado');
        }

        if (formulario.estado === 'expirado' || new Date() > formulario.expira_en) {
            throw new Error('El formulario ha expirado');
        }

        if (formulario.estado === 'pendiente') {
            formulario.estado = 'en_progreso';
            formulario.iniciado_en = new Date();
        }

        const preguntas = await CatalogoPreguntasSatisfaccion.find({ activa: true });
        
        const preguntasMap = new Map(preguntas.map((p: any) => [p.codigo, p]));
        const alertasGeneradas: string[] = [];

        for (const respuesta of datos.respuestas) {
            const pregunta: any = preguntasMap.get(respuesta.pregunta_codigo);
            if (!pregunta) continue;

            const indiceExistente = formulario.respuestas.findIndex(
                r => r.pregunta_codigo === respuesta.pregunta_codigo
            );

            const nuevaRespuesta: IRespuestaIndividual = {
                pregunta_codigo: respuesta.pregunta_codigo,
                pregunta_texto: pregunta.texto_pregunta,
                categoria: pregunta.categoria,
                valor: respuesta.valor,
                comentario: respuesta.comentario,
                respondida_en: new Date()
            };

            if (indiceExistente >= 0) {
                formulario.respuestas[indiceExistente] = nuevaRespuesta;
            } else {
                formulario.respuestas.push(nuevaRespuesta);
            }

            if (pregunta.genera_alerta && pregunta.umbral_alerta !== undefined) {
                const valorNumerico = typeof respuesta.valor === 'number' 
                    ? respuesta.valor 
                    : (respuesta.valor === true || respuesta.valor === 'Sí' ? 5 : 1);
                
                if (valorNumerico <= pregunta.umbral_alerta) {
                    alertasGeneradas.push(respuesta.pregunta_codigo);
                }
            }
        }

        formulario.metricas = this.calcularMetricas(formulario.respuestas, preguntas);
        formulario.metricas.alertas_generadas = alertasGeneradas;

        const preguntasObligatorias = preguntas.filter((p: any) => p.es_obligatoria);
        const codigosRespondidos = new Set(formulario.respuestas.map(r => r.pregunta_codigo));
        const todasObligatoriasRespondidas = preguntasObligatorias.every(
            (p: any) => codigosRespondidos.has(p.codigo)
        );

        let completado = false;
        if (todasObligatoriasRespondidas) {
            formulario.estado = 'completado';
            formulario.completado_en = new Date();
            
            if (formulario.iniciado_en) {
                formulario.metricas.tiempo_completado_segundos = Math.floor(
                    (formulario.completado_en.getTime() - formulario.iniciado_en.getTime()) / 1000
                );
            }
            completado = true;
        }

        formulario.requiere_seguimiento = alertasGeneradas.length > 0 || 
            formulario.metricas.promedio_emocional <= 2 ||
            formulario.metricas.promedio_general <= 2;

        if (datos.dispositivo) {
            formulario.dispositivo = datos.dispositivo;
        }

        await formulario.save();

        return {
            formulario,
            alertas: alertasGeneradas,
            completado
        };
    }

    /**
     * Calcular métricas del formulario
     */
    private calcularMetricas(
        respuestas: IRespuestaIndividual[], 
        preguntas: any[]
    ): IMetricasFormulario {
        const metricas: IMetricasFormulario = {
            promedio_general: 0,
            promedio_emocional: 0,
            promedio_incidentes: 0,
            promedio_ambiente: 0,
            promedio_desempeno: 0,
            promedio_apoyo: 0,
            total_preguntas: preguntas.filter((p: any) => p.es_obligatoria).length,
            preguntas_respondidas: respuestas.length,
            tiempo_completado_segundos: 0,
            alertas_generadas: []
        };

        const porCategoria: Record<string, number[]> = {
            emocional: [],
            incidentes: [],
            ambiente: [],
            desempeno: [],
            apoyo: [],
            general: []
        };

        respuestas.forEach(r => {
            if (typeof r.valor === 'number' && porCategoria[r.categoria]) {
                porCategoria[r.categoria].push(r.valor);
            }
        });

        const calcularPromedio = (arr: number[]): number => {
            if (arr.length === 0) return 0;
            return Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2));
        };

        metricas.promedio_emocional = calcularPromedio(porCategoria.emocional);
        metricas.promedio_incidentes = calcularPromedio(porCategoria.incidentes);
        metricas.promedio_ambiente = calcularPromedio(porCategoria.ambiente);
        metricas.promedio_desempeno = calcularPromedio(porCategoria.desempeno);
        metricas.promedio_apoyo = calcularPromedio(porCategoria.apoyo);

        const promedios = [
            metricas.promedio_emocional,
            metricas.promedio_ambiente,
            metricas.promedio_desempeno
        ].filter(p => p > 0);

        metricas.promedio_general = promedios.length > 0
            ? Number((promedios.reduce((a, b) => a + b, 0) / promedios.length).toFixed(2))
            : 0;

        return metricas;
    }

    /**
     * Obtener formularios pendientes de un árbitro
     */
    async obtenerPendientesArbitro(id_arbitro: string): Promise<any[]> {
        await FormularioSatisfaccionArbitro.updateMany(
            {
                estado: { $in: ['pendiente', 'en_progreso'] },
                expira_en: { $lt: new Date() }
            },
            { estado: 'expirado' }
        );

        return await FormularioSatisfaccionArbitro
            .find({
                id_arbitro,
                estado: { $in: ['pendiente', 'en_progreso'] }
            })
            .sort({ expira_en: 1 });
    }

    /**
     * Obtener historial de formularios de un árbitro
     */
    async obtenerHistorialArbitro(
        id_arbitro: string, 
        paginacion: IPaginacion = { pagina: 1, limite: 10 }
    ): Promise<{
        formularios: any[];
        total: number;
        pagina: number;
        total_paginas: number;
    }> {
        const skip = (paginacion.pagina - 1) * paginacion.limite;

        const [formularios, total] = await Promise.all([
            FormularioSatisfaccionArbitro
                .find({ id_arbitro })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(paginacion.limite),
            FormularioSatisfaccionArbitro.countDocuments({ id_arbitro })
        ]);

        return {
            formularios,
            total,
            pagina: paginacion.pagina,
            total_paginas: Math.ceil(total / paginacion.limite)
        };
    }

    /**
     * Obtener formularios que requieren seguimiento (admin/psicólogo)
     */
    async obtenerRequierenSeguimiento(
        filtros: IFiltrosFormularios = {},
        paginacion: IPaginacion = { pagina: 1, limite: 20 }
    ): Promise<{
        formularios: any[];
        total: number;
        alertas_criticas: number;
    }> {
        const query: any = {
            requiere_seguimiento: true,
            seguimiento_realizado: { $ne: true }
        };

        if (filtros.id_liga) query.id_liga = filtros.id_liga;
        if (filtros.fecha_desde || filtros.fecha_hasta) {
            query.completado_en = {};
            if (filtros.fecha_desde) query.completado_en.$gte = filtros.fecha_desde;
            if (filtros.fecha_hasta) query.completado_en.$lte = filtros.fecha_hasta;
        }

        const skip = (paginacion.pagina - 1) * paginacion.limite;

        const [formularios, total, alertasCriticas] = await Promise.all([
            FormularioSatisfaccionArbitro
                .find(query)
                .populate('id_arbitro', 'datos_personales.nombre datos_personales.apellido_p')
                .sort({ completado_en: -1 })
                .skip(skip)
                .limit(paginacion.limite),
            FormularioSatisfaccionArbitro.countDocuments(query),
            FormularioSatisfaccionArbitro.countDocuments({
                ...query,
                'metricas.promedio_emocional': { $lte: 2 }
            })
        ]);

        return {
            formularios,
            total,
            alertas_criticas: alertasCriticas
        };
    }

    /**
     * Marcar seguimiento realizado
     */
    async marcarSeguimientoRealizado(
        id_formulario: string,
        notas: string
    ): Promise<IFormularioSatisfaccionArbitro | null> {
        return await FormularioSatisfaccionArbitro.findByIdAndUpdate(
            id_formulario,
            {
                seguimiento_realizado: true,
                fecha_seguimiento: new Date(),
                notas_seguimiento: notas
            },
            { new: true }
        );
    }

    /**
     * Obtener estadísticas generales
     */
    async obtenerEstadisticas(filtros: { id_liga?: string; fecha_desde?: Date; fecha_hasta?: Date } = {}): Promise<{
        total_formularios: number;
        completados: number;
        pendientes: number;
        expirados: number;
        tasa_completado: number;
        promedio_general: number;
        promedio_emocional: number;
        requieren_seguimiento: number;
        seguimientos_pendientes: number;
        tiempo_promedio_completado: number;
    }> {
        const matchBase: any = {};
        if (filtros.id_liga) matchBase.id_liga = new Types.ObjectId(filtros.id_liga);
        if (filtros.fecha_desde || filtros.fecha_hasta) {
            matchBase.createdAt = {};
            if (filtros.fecha_desde) matchBase.createdAt.$gte = filtros.fecha_desde;
            if (filtros.fecha_hasta) matchBase.createdAt.$lte = filtros.fecha_hasta;
        }

        const [estadisticas] = await FormularioSatisfaccionArbitro.aggregate([
            { $match: matchBase },
            {
                $group: {
                    _id: null,
                    total: { $sum: 1 },
                    completados: {
                        $sum: { $cond: [{ $eq: ['$estado', 'completado'] }, 1, 0] }
                    },
                    pendientes: {
                        $sum: { $cond: [{ $in: ['$estado', ['pendiente', 'en_progreso']] }, 1, 0] }
                    },
                    expirados: {
                        $sum: { $cond: [{ $eq: ['$estado', 'expirado'] }, 1, 0] }
                    },
                    promedio_general: { $avg: '$metricas.promedio_general' },
                    promedio_emocional: { $avg: '$metricas.promedio_emocional' },
                    requieren_seguimiento: {
                        $sum: { $cond: ['$requiere_seguimiento', 1, 0] }
                    },
                    seguimientos_pendientes: {
                        $sum: {
                            $cond: [
                                { $and: ['$requiere_seguimiento', { $ne: ['$seguimiento_realizado', true] }] },
                                1,
                                0
                            ]
                        }
                    },
                    tiempo_promedio: { $avg: '$metricas.tiempo_completado_segundos' }
                }
            }
        ]);

        if (!estadisticas) {
            return {
                total_formularios: 0,
                completados: 0,
                pendientes: 0,
                expirados: 0,
                tasa_completado: 0,
                promedio_general: 0,
                promedio_emocional: 0,
                requieren_seguimiento: 0,
                seguimientos_pendientes: 0,
                tiempo_promedio_completado: 0
            };
        }

        return {
            total_formularios: estadisticas.total,
            completados: estadisticas.completados,
            pendientes: estadisticas.pendientes,
            expirados: estadisticas.expirados,
            tasa_completado: estadisticas.total > 0 
                ? Number(((estadisticas.completados / estadisticas.total) * 100).toFixed(1))
                : 0,
            promedio_general: Number((estadisticas.promedio_general || 0).toFixed(2)),
            promedio_emocional: Number((estadisticas.promedio_emocional || 0).toFixed(2)),
            requieren_seguimiento: estadisticas.requieren_seguimiento,
            seguimientos_pendientes: estadisticas.seguimientos_pendientes,
            tiempo_promedio_completado: Math.round(estadisticas.tiempo_promedio || 0)
        };
    }

    /**
     * Obtener tendencias de un árbitro
     */
    async obtenerTendenciasArbitro(id_arbitro: string, ultimos_partidos: number = 10): Promise<{
        tendencia_emocional: { fecha: Date; valor: number }[];
        tendencia_general: { fecha: Date; valor: number }[];
        incidentes_reportados: number;
        promedio_historico: number;
    }> {
        const formularios = await FormularioSatisfaccionArbitro
            .find({
                id_arbitro,
                estado: 'completado'
            })
            .sort({ completado_en: -1 })
            .limit(ultimos_partidos);

        const tendencia_emocional = formularios.map((f: any) => ({
            fecha: f.completado_en!,
            valor: f.metricas.promedio_emocional
        })).reverse();

        const tendencia_general = formularios.map((f: any) => ({
            fecha: f.completado_en!,
            valor: f.metricas.promedio_general
        })).reverse();

        const incidentes_reportados = formularios.filter((f: any) => 
            f.respuestas.some((r: any) => 
                r.categoria === 'incidentes' && 
                (r.valor === true || r.valor === 5 || r.valor === 'Sí')
            )
        ).length;

        const promedio_historico = formularios.length > 0
            ? formularios.reduce((sum: number, f: any) => sum + f.metricas.promedio_general, 0) / formularios.length
            : 0;

        return {
            tendencia_emocional,
            tendencia_general,
            incidentes_reportados,
            promedio_historico: Number(promedio_historico.toFixed(2))
        };
    }
}

export default new FormularioSatisfaccionService();
