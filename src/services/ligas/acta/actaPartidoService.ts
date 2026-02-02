// services/actaPartidoService.ts

import { ActaPartidoPDFGenerator } from './pdfGenerator';
import path from 'path';
import fs from 'fs';
import { ActaPartidoPDF, JugadorPDF, CambioPDF, TarjetaPDF } from '../../../models/types/ActaPartidoPDF';
import Partido from '../../../models/BD/Partido';
import Liga from '../../../models/BD/Liga';
import Jornada from '../../../models/BD/Jornada';
import Cancha from '../../../models/BD/Cancha';
import Usuario from '../../../models/BD/Usuario.model';


export class ActaPartidoService {

    async obtenerDatosPartidoCompleto(partidoId: string): Promise<ActaPartidoPDF> {
        const partido = await Partido.findById(partidoId)
            .populate('id_liga')
            .populate('id_jornada')
            .populate('arbitraje.id_arbitro_principal')
            .populate('arbitraje.arbitros_asistentes')
            .populate('cancha.id_cancha')
            .lean();

        if (!partido) {
            throw new Error('Partido no encontrado');
        }

        const liga = await Liga.findById(partido.id_liga).lean();
        if (!liga) {
            throw new Error('Liga no encontrada');
        }

        const jornada = await Jornada.findById(partido.id_jornada).lean();
        if (!jornada) {
            throw new Error('Jornada no encontrada');
        }

        const arbitroPrincipal = await Usuario.findById(
          partido.arbitraje.id_arbitro_principal
        ).lean();

        const arbitrosAsistentes = await Usuario.find({
            id_usuario: { $in: partido.arbitraje.arbitros_asistentes || [] }
        }).lean();

        const cancha = await Cancha.findById(partido.cancha.id_cancha).lean();

        const datosActa = await this.transformarPartidoAActa(
            partido,
            liga,
            jornada,
            arbitroPrincipal,
            arbitrosAsistentes,
            cancha
        );

        return datosActa;
    }

    private async transformarPartidoAActa(
        partido: any,
        liga: any,
        jornada: any,
        arbitroPrincipal: any,
        arbitrosAsistentes: any[],
        cancha: any
    ): Promise<ActaPartidoPDF> {

        const equipoLocal = await this.procesarEquipo(
            partido.equipos.local,
            partido.eventos,
            'local'
        );

        const equipoVisitante = await this.procesarEquipo(
            partido.equipos.visitante,
            partido.eventos,
            'visitante'
        );

        return {
            // codigo_unico: usa partido.codigo_unico si existe, sino cae al _id de Mongo
            codigo_unico: partido.codigo_unico || partido._id.toString(),

            liga_nombre: liga.nombre_liga,
            jornada_numero: jornada.numero_jornada,
            temporada: liga.temporada,
            categoria: partido.id_categoria,

            fecha: new Date(partido.horarios.programado.fecha),
            hora_inicio_programada: partido.horarios.programado.hora_inicio,
            hora_inicio_real: partido.horarios.real?.hora_inicio || partido.horarios.programado.hora_inicio,
            hora_termino_real: partido.horarios.real?.hora_termino || partido.horarios.programado.hora_termino,

            estadio_nombre: partido.cancha.nombre,
            ciudad: this.extraerCiudad(partido.cancha.direccion),
            estado: this.extraerEstado(partido.cancha.direccion),

            equipo_local: equipoLocal,
            equipo_visitante: equipoVisitante,

            goles_local: partido.resultado.goles_local,
            goles_visitante: partido.resultado.goles_visitante,

            cambios_local: this.extraerCambios(partido.eventos, 'local'),
            cambios_visitante: this.extraerCambios(partido.eventos, 'visitante'),

            tarjetas_local: this.extraerTarjetas(partido.eventos, 'local'),
            tarjetas_visitante: this.extraerTarjetas(partido.eventos, 'visitante'),

            arbitro_principal: arbitroPrincipal
                ? `${arbitroPrincipal.datos_personales.nombre} ${arbitroPrincipal.datos_personales.apellido_p} ${arbitroPrincipal.datos_personales.apellido_m}`
                : 'No asignado',
            arbitro_asistente_1: arbitrosAsistentes[0]
                ? `${arbitrosAsistentes[0].datos_personales.nombre} ${arbitrosAsistentes[0].datos_personales.apellido_p} ${arbitrosAsistentes[0].datos_personales.apellido_m}`
                : undefined,
            arbitro_asistente_2: arbitrosAsistentes[1]
                ? `${arbitrosAsistentes[1].datos_personales.nombre} ${arbitrosAsistentes[1].datos_personales.apellido_p} ${arbitrosAsistentes[1].datos_personales.apellido_m}`
                : undefined,

            incidentes: partido.arbitraje.incidencias_arbitrales?.map((inc: any) =>
                `Min ${inc.minuto}: ${inc.descripcion} - ${inc.accion_tomada}`
            ),

            estado_terreno: cancha?.condiciones as any,
            estado_instalaciones: cancha?.estado_instalaciones as any,
            conducta_publico: 'Buena',

            condiciones_climaticas: partido.condiciones_climaticas,
            observaciones_arbitro: partido.arbitraje.observaciones,

            asistencia_aproximada: partido.metadata?.asistencia_aproximada,
            
            goles_detalle: this.extraerGolesDetallados(partido.eventos)
        };
    }

    private async procesarEquipo(equipoData: any, eventos: any[], tipo: 'local' | 'visitante') {
        return {
            nombre: equipoData.nombre,
            alineacion_titular: this.transformarJugadores(
                equipoData.alineacion_titular,
                eventos,
                tipo
            ),
            suplentes: this.transformarJugadores(
                equipoData.suplentes,
                eventos,
                tipo
            ),
            cuerpo_tecnico: {
                dt_nombre: equipoData.cuerpo_tecnico?.dt_nombre || 'No asignado',
                dt_cargo: equipoData.cuerpo_tecnico?.dt_cargo || 'DT',
                auxiliares: equipoData.cuerpo_tecnico?.auxiliares || []
            }
        };
    }

    private transformarJugadores(
        jugadores: any[],
        eventos: any[],
        equipo: 'local' | 'visitante'
    ): JugadorPDF[] {
        return jugadores.map(jugador => {
            const goles = eventos.filter(e =>
                e.tipo === 'gol' &&
                e.equipo === equipo &&
                e.jugador.id_jugador.toString() === jugador.id_jugador.toString() &&
                !e.datos_adicionales?.es_autogol
            );

            return {
                numero: jugador.numero_camiseta,
                nombre: jugador.nombre_completo,
                posicion: this.mapearPosicion(jugador.posicion),
                capitan: jugador.capitán || false,
                goles: goles.length,
                minuto_gol: goles.length > 0 ? goles[0].minuto : undefined
            };
        });
    }

    private extraerGolesDetallados(eventos: any[]): Array<{
        minuto: number;
        jugador_nombre: string;
        jugador_numero: number;
        equipo: 'local' | 'visitante';
        tipo_gol?: string;
    }> {
        return eventos
            .filter(e => e.tipo === 'gol' && !e.datos_adicionales?.es_autogol)
            .map(e => ({
                minuto: e.minuto,
                jugador_nombre: e.jugador.nombre,
                jugador_numero: e.jugador.numero,
                equipo: e.equipo,
                tipo_gol: e.datos_adicionales?.tipo_gol
            }))
            .sort((a, b) => a.minuto - b.minuto);
    }

    private extraerCambios(eventos: any[], equipo: 'local' | 'visitante'): CambioPDF[] {
        return eventos
            .filter(e => e.tipo === 'cambio' && e.equipo === equipo)
            .map(e => ({
                minuto: e.minuto,
                sale_numero: e.jugador.numero,
                sale_nombre: e.jugador.nombre,
                entra_numero: e.datos_adicionales?.jugador_entrante_numero || 0,
                entra_nombre: e.datos_adicionales?.jugador_entrante_nombre || 'N/A'
            }))
            .sort((a, b) => a.minuto - b.minuto);
    }

    private extraerTarjetas(eventos: any[], equipo: 'local' | 'visitante'): TarjetaPDF[] {
        return eventos
            .filter(e =>
                (e.tipo === 'tarjeta_amarilla' || e.tipo === 'tarjeta_roja') &&
                e.equipo === equipo
            )
            .map(e => {
                const tipoTarjeta: 'amarilla' | 'roja' = e.tipo === 'tarjeta_amarilla' ? 'amarilla' : 'roja';

                return {
                    minuto: e.minuto,
                    numero: e.jugador.numero,
                    nombre: e.jugador.nombre,
                    tipo: tipoTarjeta,
                    motivo: e.datos_adicionales?.motivo_tarjeta_nombre ||
                        e.datos_adicionales?.motivo_tarjeta ||
                        'Conducta antideportiva'
                };
            })
            .sort((a, b) => a.minuto - b.minuto);
    }

    private mapearPosicion(posicion: string): string {
        const mapeo: { [key: string]: string } = {
            'Portero': 'POR',
            'Defensa': 'DEF',
            'Mediocampista': 'MED',
            'Delantero': 'DEL',
            'Defensa Central': 'DC',
            'Lateral Derecho': 'LD',
            'Lateral Izquierdo': 'LI',
            'Mediocampista Defensivo': 'MCD',
            'Mediocampista Ofensivo': 'MCO',
            'Extremo Derecho': 'ED',
            'Extremo Izquierdo': 'EI',
            'Delantero Centro': 'DC'
        };

        return mapeo[posicion] || posicion.substring(0, 3).toUpperCase();
    }

    private extraerCiudad(direccion: string): string {
        if (!direccion) return 'No especificado';
        const partes = direccion.split(',');
        return partes[partes.length - 3]?.trim() || partes[0]?.trim() || 'No especificado';
    }

    private extraerEstado(direccion: string): string {
        if (!direccion) return 'No especificado';
        const partes = direccion.split(',');
        return partes[partes.length - 2]?.trim() || 'No especificado';
    }

    async generarPDFActa(partidoId: string, outputDir?: string): Promise<string> {
        const datosActa = await this.obtenerDatosPartidoCompleto(partidoId);

        const logoPath = path.join(process.cwd(), 'assets', 'logo_bioprode.png');
        const defaultOutputDir = path.join(__dirname, '../../pdfs');
        const finalOutputDir = outputDir || defaultOutputDir;

        if (!fs.existsSync(finalOutputDir)) {
            fs.mkdirSync(finalOutputDir, { recursive: true });
        }

        const outputPath = path.join(finalOutputDir, `acta_${partidoId}_${Date.now()}.pdf`);

        const generator = new ActaPartidoPDFGenerator(logoPath);
        await generator.generarActa(datosActa, outputPath);

        return outputPath;
    }

    async generarActasPorLiga(ligaId: string, outputDir?: string): Promise<string[]> {
        const partidos = await Partido.find({
            id_liga: ligaId,
            estado: 'finalizado',
            acta_cerrada: true
        }).lean();

        if (partidos.length === 0) {
            throw new Error('No hay partidos finalizados en esta liga');
        }

        const pdfPaths: string[] = [];

        for (const partido of partidos) {
            try {
                const pdfPath = await this.generarPDFActa(
                    partido._id.toString(),
                    outputDir
                );
                pdfPaths.push(pdfPath);
            } catch (error) {
                console.error(`Error generando acta para partido ${partido._id}:`, error);
            }
        }

        return pdfPaths;
    }

    async generarActaPorJornada(jornadaId: string, outputDir?: string): Promise<string[]> {
        const partidos = await Partido.find({
            id_jornada: jornadaId,
            estado: 'finalizado'
        }).lean();

        if (partidos.length === 0) {
            throw new Error('No hay partidos finalizados en esta jornada');
        }

        const pdfPaths: string[] = [];

        for (const partido of partidos) {
            try {
                const pdfPath = await this.generarPDFActa(
                    partido._id.toString(),
                    outputDir
                );
                pdfPaths.push(pdfPath);
            } catch (error) {
                console.error(`Error generando acta para partido ${partido._id}:`, error);
            }
        }

        return pdfPaths;
    }
}

export default new ActaPartidoService();