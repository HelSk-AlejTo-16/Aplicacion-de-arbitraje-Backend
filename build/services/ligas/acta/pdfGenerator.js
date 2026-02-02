"use strict";
// services/pdfGenerator.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActaPartidoPDFGenerator = void 0;
const jspdf_1 = __importDefault(require("jspdf"));
const jspdf_autotable_1 = __importDefault(require("jspdf-autotable"));
const fs_1 = __importDefault(require("fs"));
const COLORS = {
    black: [0, 0, 0],
    white: [255, 255, 255],
    lightGray: [240, 240, 240],
    mediumGray: [200, 200, 200],
    darkGray: [80, 80, 80]
};
class ActaPartidoPDFGenerator {
    constructor(logoPath) {
        this.margin = 20;
        this.currentY = 20;
        this.logoPath = logoPath;
        this.doc = new jspdf_1.default({
            orientation: 'portrait',
            unit: 'mm',
            format: 'letter'
        });
        this.pageWidth = this.doc.internal.pageSize.width;
        this.pageHeight = this.doc.internal.pageSize.height;
    }
    checkAddPage(heightNeeded) {
        if (this.currentY + heightNeeded > this.pageHeight - 20) {
            this.doc.addPage();
            this.currentY = 20;
        }
    }
    async generarActa(datos, outputPath) {
        // Página 1
        this.agregarEncabezado(datos);
        this.agregarInfoPartido(datos);
        this.agregarAlineaciones(datos);
        this.agregarCambios(datos);
        // Página 2
        this.doc.addPage();
        this.currentY = 20;
        this.agregarMiniHeader(datos);
        this.agregarResultado(datos);
        this.agregarTablaGoles(datos);
        this.agregarTarjetas(datos);
        this.agregarIncidentes(datos);
        // Sección final
        this.agregarCondiciones(datos);
        this.agregarCuerpoTecnico(datos);
        this.agregarObservacionesArbitro(datos);
        this.agregarFirmaArbitro(datos);
        this.agregarFooter();
        // Guardar PDF
        const pdfBuffer = this.doc.output('arraybuffer');
        fs_1.default.writeFileSync(outputPath, Buffer.from(pdfBuffer));
    }
    agregarEncabezado(datos) {
        // Logo en la esquina superior izquierda
        if (fs_1.default.existsSync(this.logoPath)) {
            const logoData = fs_1.default.readFileSync(this.logoPath).toString('base64');
            const logoWidth = 35;
            const logoHeight = 14;
            this.doc.addImage(logoData, 'PNG', this.margin, 10, logoWidth, logoHeight);
        }
        // Número de acta en esquina superior derecha
        if (datos.codigo_unico) {
            this.doc.setTextColor(...COLORS.darkGray);
            this.doc.setFontSize(6);
            this.doc.setFont('helvetica', 'normal');
            this.doc.text(`N° Acta: ${datos.codigo_unico}`, this.pageWidth - this.margin, 10, { align: 'right' });
        }
        // Título principal centrado
        this.doc.setTextColor(...COLORS.black);
        this.doc.setFontSize(16);
        this.doc.setFont('helvetica', 'bold');
        this.doc.text('ACTA OFICIAL DE PARTIDO', this.pageWidth / 2, 20, { align: 'center' });
        // Línea separadora
        this.doc.setLineWidth(0.5);
        this.doc.setDrawColor(...COLORS.black);
        this.doc.line(this.margin, 25, this.pageWidth - this.margin, 25);
        this.currentY = 30;
        // Información de torneo
        this.doc.setFontSize(10);
        this.doc.setFont('helvetica', 'bold');
        this.doc.text(`TORNEO ${datos.liga_nombre.toUpperCase()}`, this.margin, this.currentY);
        this.doc.text(`JORNADA ${datos.jornada_numero}`, this.pageWidth - this.margin, this.currentY, { align: 'right' });
        this.currentY += 8;
        // Tabla de arbitraje
        this.agregarTablaArbitraje(datos);
    }
    agregarTablaArbitraje(datos) {
        const tableData = [
            ['ÁRBITRO:', datos.arbitro_principal]
        ];
        if (datos.arbitro_asistente_1) {
            tableData.push(['ÁRBITRO ASISTENTE N°1:', datos.arbitro_asistente_1]);
        }
        if (datos.arbitro_asistente_2) {
            tableData.push(['ÁRBITRO ASISTENTE N°2:', datos.arbitro_asistente_2]);
        }
        if (datos.cuarto_arbitro) {
            tableData.push(['CUARTO OFICIAL:', datos.cuarto_arbitro]);
        }
        (0, jspdf_autotable_1.default)(this.doc, {
            startY: this.currentY,
            body: tableData,
            theme: 'plain',
            styles: {
                fontSize: 9,
                textColor: COLORS.black,
                lineColor: COLORS.black,
                lineWidth: 0.1
            },
            columnStyles: {
                0: { cellWidth: 50, fontStyle: 'bold' },
                1: { cellWidth: 'auto' }
            },
            margin: { left: this.margin, right: this.margin }
        });
        this.currentY = this.doc.lastAutoTable.finalY + 5;
    }
    agregarInfoPartido(datos) {
        // Línea separadora
        this.doc.setLineWidth(0.3);
        this.doc.line(this.margin, this.currentY, this.pageWidth - this.margin, this.currentY);
        this.currentY += 5;
        const fechaFormateada = datos.fecha.toLocaleDateString('es-MX', {
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        }).toUpperCase();
        this.doc.setFontSize(10);
        this.doc.setFont('helvetica', 'bold');
        this.doc.text('TEMPORADA:', this.margin, this.currentY);
        this.doc.setFont('helvetica', 'normal');
        this.doc.text(datos.temporada, this.margin + 30, this.currentY);
        this.currentY += 6;
        this.doc.setFont('helvetica', 'normal');
        this.doc.text(`ACTA DEL PARTIDO DE FÚTBOL DE CAMPEONATO DE LIGA EFECTUADO`, this.margin, this.currentY);
        this.currentY += 5;
        this.doc.text(`EL ${fechaFormateada} A LAS ${datos.hora_inicio_programada} HRS. EN EL ${datos.estadio_nombre.toUpperCase()}`, this.margin, this.currentY);
        this.currentY += 5;
        this.doc.text(`DE LA CIUDAD DE ${datos.ciudad.toUpperCase()}, ${datos.estado.toUpperCase()}. ENTRE LOS EQUIPOS DE ${datos.categoria.toUpperCase()}`, this.margin, this.currentY);
        this.currentY += 8;
    }
    agregarAlineaciones(datos) {
        const columnWidth = (this.pageWidth - 3 * this.margin) / 2;
        const startY = this.currentY;
        // Encabezados de equipos
        this.doc.setFillColor(...COLORS.lightGray);
        this.doc.rect(this.margin, this.currentY, columnWidth, 8, 'F');
        this.doc.rect(this.pageWidth / 2 + 5, this.currentY, columnWidth, 8, 'F');
        this.doc.setDrawColor(...COLORS.black);
        this.doc.setLineWidth(0.3);
        this.doc.rect(this.margin, this.currentY, columnWidth, 8, 'S');
        this.doc.rect(this.pageWidth / 2 + 5, this.currentY, columnWidth, 8, 'S');
        this.doc.setTextColor(...COLORS.black);
        this.doc.setFontSize(10);
        this.doc.setFont('helvetica', 'bold');
        this.doc.text('CLUB LOCAL', this.margin + columnWidth / 2, this.currentY + 5.5, { align: 'center' });
        this.doc.text('CLUB VISITANTE', this.pageWidth / 2 + 5 + columnWidth / 2, this.currentY + 5.5, { align: 'center' });
        this.currentY += 10;
        // Nombres de equipos
        this.doc.setFontSize(9);
        this.doc.text(datos.equipo_local.nombre.toUpperCase(), this.margin + columnWidth / 2, this.currentY + 3, { align: 'center' });
        this.doc.text(datos.equipo_visitante.nombre.toUpperCase(), this.pageWidth / 2 + 5 + columnWidth / 2, this.currentY + 3, { align: 'center' });
        this.currentY += 8;
        // ALINEACIÓN INICIAL
        this.doc.setFontSize(8);
        this.doc.setFont('helvetica', 'bold');
        this.doc.text('ALINEACIÓN INICIAL', this.margin, this.currentY);
        this.doc.text('ALINEACIÓN INICIAL', this.pageWidth / 2 + 5, this.currentY);
        this.currentY += 5;
        // Jugadores titulares
        const localY = this.agregarListaJugadores(datos.equipo_local.alineacion_titular, this.margin, this.currentY, columnWidth, datos.goles_detalle, 'local');
        const visitanteY = this.agregarListaJugadores(datos.equipo_visitante.alineacion_titular, this.pageWidth / 2 + 5, this.currentY, columnWidth, datos.goles_detalle, 'visitante');
        this.currentY = Math.max(localY, visitanteY) + 5;
        // SUPLENTES
        this.doc.setFontSize(8);
        this.doc.setFont('helvetica', 'bold');
        this.doc.text('SUPLENTES', this.margin, this.currentY);
        this.doc.text('SUPLENTES', this.pageWidth / 2 + 5, this.currentY);
        this.currentY += 5;
        const localSupY = this.agregarListaSuplentes(datos.equipo_local.suplentes, this.margin, this.currentY, columnWidth);
        const visitanteSupY = this.agregarListaSuplentes(datos.equipo_visitante.suplentes, this.pageWidth / 2 + 5, this.currentY, columnWidth);
        this.currentY = Math.max(localSupY, visitanteSupY) + 8;
    }
    agregarListaJugadores(jugadores, x, startY, width, goles, equipo) {
        let y = startY;
        this.doc.setFontSize(7);
        this.doc.setFont('helvetica', 'normal');
        jugadores.forEach((jugador) => {
            // Buscar goles del jugador
            const golesJugador = goles.filter(g => g.equipo === equipo &&
                g.jugador_numero === jugador.numero);
            let texto = `${jugador.numero}.- ${jugador.nombre} (${jugador.posicion})`;
            if (jugador.capitan) {
                texto += ' (C)';
            }
            if (golesJugador.length > 0) {
                const minutosGol = golesJugador.map(g => `Min: ${g.minuto}`).join(', ');
                texto += ` G (${golesJugador.length} ${minutosGol})`;
            }
            const lines = this.doc.splitTextToSize(texto, width - 2);
            this.doc.text(lines, x + 1, y);
            y += lines.length * 3.5;
        });
        return y;
    }
    agregarListaSuplentes(suplentes, x, startY, width) {
        let y = startY;
        this.doc.setFontSize(7);
        this.doc.setFont('helvetica', 'normal');
        suplentes.forEach((jugador) => {
            const texto = `${jugador.numero}.- ${jugador.nombre}`;
            const lines = this.doc.splitTextToSize(texto, width - 2);
            this.doc.text(lines, x + 1, y);
            y += lines.length * 3.5;
        });
        return y;
    }
    agregarCambios(datos) {
        if (datos.cambios_local.length === 0 && datos.cambios_visitante.length === 0) {
            return;
        }
        const maxCambios = Math.max(datos.cambios_local.length, datos.cambios_visitante.length);
        this.checkAddPage(15 + (maxCambios * 8));
        // Línea separadora
        this.doc.setLineWidth(0.3);
        this.doc.line(this.margin, this.currentY, this.pageWidth - this.margin, this.currentY);
        this.currentY += 5;
        this.doc.setFontSize(9);
        this.doc.setFont('helvetica', 'bold');
        this.doc.text('CAMBIOS', this.margin, this.currentY);
        this.currentY += 6;
        const columnWidth = (this.pageWidth - 3 * this.margin) / 2;
        for (let i = 0; i < maxCambios; i++) {
            if (i < datos.cambios_local.length) {
                this.agregarCambioItem(datos.cambios_local[i], this.margin, this.currentY, columnWidth);
            }
            if (i < datos.cambios_visitante.length) {
                this.agregarCambioItem(datos.cambios_visitante[i], this.pageWidth / 2 + 5, this.currentY, columnWidth);
            }
            this.currentY += 8;
        }
        this.currentY += 3;
    }
    agregarCambioItem(cambio, x, y, width) {
        this.doc.setFontSize(7);
        this.doc.setFont('helvetica', 'normal');
        const texto = `(${cambio.entra_numero}) ${cambio.entra_nombre} por (${cambio.sale_numero}) ${cambio.sale_nombre} Min: ${cambio.minuto}`;
        const lines = this.doc.splitTextToSize(texto, width - 2);
        this.doc.text(lines, x + 1, y);
    }
    agregarMiniHeader(datos) {
        // Número de acta en esquina superior derecha
        if (datos.codigo_unico) {
            this.doc.setTextColor(...COLORS.darkGray);
            this.doc.setFontSize(6);
            this.doc.setFont('helvetica', 'normal');
            this.doc.text(`N° Acta: ${datos.codigo_unico}`, this.pageWidth - this.margin, 8, { align: 'right' });
        }
        // Línea superior
        this.doc.setLineWidth(0.5);
        this.doc.setDrawColor(...COLORS.black);
        this.doc.line(this.margin, 15, this.pageWidth - this.margin, 15);
        this.doc.setTextColor(...COLORS.black);
        this.doc.setFontSize(10);
        this.doc.setFont('helvetica', 'bold');
        this.doc.text(`${datos.liga_nombre.toUpperCase()} - JORNADA ${datos.jornada_numero}`, this.pageWidth / 2, 12, { align: 'center' });
        this.currentY = 20;
    }
    agregarResultado(datos) {
        // Tabla de resultado
        const tableData = [
            [datos.equipo_local.nombre.toUpperCase(), datos.equipo_visitante.nombre.toUpperCase()],
            [`Total Tantos: ${datos.goles_local}`, `Total Tantos: ${datos.goles_visitante}`]
        ];
        (0, jspdf_autotable_1.default)(this.doc, {
            startY: this.currentY,
            body: tableData,
            theme: 'grid',
            styles: {
                fontSize: 9,
                textColor: COLORS.black,
                halign: 'center',
                lineColor: COLORS.black,
                lineWidth: 0.3
            },
            columnStyles: {
                0: { cellWidth: (this.pageWidth - 2 * this.margin) / 2, fontStyle: 'bold' },
                1: { cellWidth: (this.pageWidth - 2 * this.margin) / 2, fontStyle: 'bold' }
            },
            margin: { left: this.margin, right: this.margin }
        });
        this.currentY = this.doc.lastAutoTable.finalY + 8;
    }
    agregarTablaGoles(datos) {
        if (!datos.goles_detalle || datos.goles_detalle.length === 0) {
            return;
        }
        const golesLocal = datos.goles_detalle.filter(g => g.equipo === 'local');
        const golesVisitante = datos.goles_detalle.filter(g => g.equipo === 'visitante');
        if (golesLocal.length === 0 && golesVisitante.length === 0) {
            return;
        }
        const maxGoles = Math.max(golesLocal.length, golesVisitante.length);
        this.checkAddPage(20 + (maxGoles * 5));
        this.doc.setFontSize(9);
        this.doc.setFont('helvetica', 'bold');
        this.doc.text('ANOTACIONES', this.margin, this.currentY);
        this.currentY += 5;
        const columnWidth = (this.pageWidth - 3 * this.margin) / 2;
        const startY = this.currentY;
        // Columna local
        let localY = startY;
        if (golesLocal.length > 0) {
            this.doc.setFontSize(8);
            this.doc.setFont('helvetica', 'bold');
            this.doc.text(`${datos.equipo_local.nombre.toUpperCase()}:`, this.margin, localY);
            localY += 4;
            this.doc.setFontSize(7);
            this.doc.setFont('helvetica', 'normal');
            golesLocal.forEach((gol) => {
                const texto = `#${gol.jugador_numero} ${gol.jugador_nombre} (Min: ${gol.minuto})`;
                const lines = this.doc.splitTextToSize(texto, columnWidth - 5);
                this.doc.text(lines, this.margin, localY);
                localY += lines.length * 4;
            });
        }
        // Columna visitante
        let visitanteY = startY;
        if (golesVisitante.length > 0) {
            this.doc.setFontSize(8);
            this.doc.setFont('helvetica', 'bold');
            this.doc.text(`${datos.equipo_visitante.nombre.toUpperCase()}:`, this.pageWidth / 2 + 5, visitanteY);
            visitanteY += 4;
            this.doc.setFontSize(7);
            this.doc.setFont('helvetica', 'normal');
            golesVisitante.forEach((gol) => {
                const texto = `#${gol.jugador_numero} ${gol.jugador_nombre} (Min: ${gol.minuto})`;
                const lines = this.doc.splitTextToSize(texto, columnWidth - 5);
                this.doc.text(lines, this.pageWidth / 2 + 5, visitanteY);
                visitanteY += lines.length * 4;
            });
        }
        this.currentY = Math.max(localY, visitanteY) + 3;
    }
    agregarTarjetas(datos) {
        if (datos.tarjetas_local.length === 0 && datos.tarjetas_visitante.length === 0) {
            return;
        }
        const maxTarjetas = Math.max(datos.tarjetas_local.length, datos.tarjetas_visitante.length);
        this.checkAddPage(20 + (maxTarjetas * 12));
        // Línea separadora
        this.doc.setLineWidth(0.3);
        this.doc.line(this.margin, this.currentY, this.pageWidth - this.margin, this.currentY);
        this.currentY += 5;
        const columnWidth = (this.pageWidth - 3 * this.margin) / 2;
        const startY = this.currentY;
        // Encabezados
        if (datos.tarjetas_local.length > 0) {
            this.doc.setFontSize(8);
            this.doc.setFont('helvetica', 'bold');
            this.doc.text(`TARJETAS DEL EQUIPO ${datos.equipo_local.nombre.toUpperCase()}`, this.margin, this.currentY);
        }
        if (datos.tarjetas_visitante.length > 0) {
            this.doc.setFontSize(8);
            this.doc.setFont('helvetica', 'bold');
            this.doc.text(`TARJETAS DEL EQUIPO ${datos.equipo_visitante.nombre.toUpperCase()}`, this.pageWidth / 2 + 5, this.currentY);
        }
        this.currentY += 5;
        // Agregar tarjetas en dos columnas
        const localY = this.agregarTarjetasColumna(datos.tarjetas_local, this.margin, this.currentY, columnWidth);
        const visitanteY = this.agregarTarjetasColumna(datos.tarjetas_visitante, this.pageWidth / 2 + 5, this.currentY, columnWidth);
        this.currentY = Math.max(localY, visitanteY) + 3;
    }
    agregarTarjetasColumna(tarjetas, x, startY, width) {
        let y = startY;
        this.doc.setFontSize(7);
        tarjetas.forEach((tarjeta) => {
            this.doc.setFont('helvetica', 'normal');
            const tipoText = tarjeta.tipo === 'amarilla' ? 'Amonestación' : 'Expulsión';
            const texto = `${tarjeta.numero} ${tarjeta.nombre} Min: ${tarjeta.minuto} ${tipoText}`;
            const lines1 = this.doc.splitTextToSize(texto, width - 2);
            this.doc.text(lines1, x + 1, y);
            y += lines1.length * 3.5;
            const lines2 = this.doc.splitTextToSize(tarjeta.motivo.toUpperCase(), width - 2);
            this.doc.text(lines2, x + 1, y);
            y += lines2.length * 3.5 + 3;
        });
        return y;
    }
    agregarIncidentes(datos) {
        if (!datos.incidentes || datos.incidentes.length === 0) {
            return;
        }
        this.checkAddPage(30);
        // Línea separadora
        this.doc.setLineWidth(0.3);
        this.doc.line(this.margin, this.currentY, this.pageWidth - this.margin, this.currentY);
        this.currentY += 5;
        this.doc.setFontSize(9);
        this.doc.setFont('helvetica', 'bold');
        this.doc.text('Incidentes del Partido', this.margin, this.currentY);
        this.currentY += 6;
        this.doc.setFontSize(7);
        this.doc.setFont('helvetica', 'normal');
        datos.incidentes.forEach((incidente, index) => {
            const texto = `${index + 1}.- ${incidente.toUpperCase()}`;
            const lines = this.doc.splitTextToSize(texto, this.pageWidth - 2 * this.margin);
            this.doc.text(lines, this.margin, this.currentY);
            this.currentY += lines.length * 4 + 2;
        });
        this.currentY += 3;
    }
    agregarCondiciones(datos) {
        // Calcular espacio necesario
        const espacioNecesario = 60;
        this.checkAddPage(espacioNecesario);
        // Línea separadora
        this.doc.setLineWidth(0.3);
        this.doc.line(this.margin, this.currentY, this.pageWidth - this.margin, this.currentY);
        this.currentY += 5;
        this.doc.setFontSize(8);
        this.doc.setFont('helvetica', 'bold');
        this.doc.text('Estado del Terreno:', this.margin, this.currentY);
        this.doc.setFont('helvetica', 'normal');
        this.doc.text(datos.estado_terreno || 'No especificado', this.margin + 40, this.currentY);
        this.currentY += 5;
        this.doc.setFont('helvetica', 'bold');
        this.doc.text('Estado de las Instalaciones:', this.margin, this.currentY);
        this.doc.setFont('helvetica', 'normal');
        this.doc.text(datos.estado_instalaciones || 'No especificado', this.margin + 50, this.currentY);
        this.currentY += 5;
        this.doc.setFont('helvetica', 'bold');
        this.doc.text('Conducta del Público:', this.margin, this.currentY);
        this.doc.setFont('helvetica', 'normal');
        this.doc.text(datos.conducta_publico || 'No especificado', this.margin + 45, this.currentY);
        this.currentY += 8;
    }
    agregarCuerpoTecnico(datos) {
        // Tabla de cuerpo técnico
        const tableData = [
            [
                datos.equipo_local.cuerpo_tecnico.dt_nombre || 'No asignado',
                datos.equipo_visitante.cuerpo_tecnico.dt_nombre || 'No asignado'
            ],
            [
                datos.equipo_local.cuerpo_tecnico.dt_cargo || 'DT',
                datos.equipo_visitante.cuerpo_tecnico.dt_cargo || 'DT'
            ]
        ];
        (0, jspdf_autotable_1.default)(this.doc, {
            startY: this.currentY,
            head: [['CUERPO TÉCNICO', '']],
            body: tableData,
            theme: 'grid',
            headStyles: {
                fillColor: COLORS.lightGray,
                textColor: COLORS.black,
                fontSize: 8,
                fontStyle: 'bold',
                halign: 'center',
                lineColor: COLORS.black,
                lineWidth: 0.3
            },
            styles: {
                fontSize: 7,
                textColor: COLORS.black,
                halign: 'center',
                lineColor: COLORS.black,
                lineWidth: 0.3
            },
            columnStyles: {
                0: { cellWidth: (this.pageWidth - 2 * this.margin) / 2 },
                1: { cellWidth: (this.pageWidth - 2 * this.margin) / 2 }
            },
            margin: { left: this.margin, right: this.margin }
        });
        this.currentY = this.doc.lastAutoTable.finalY + 8;
    }
    agregarObservacionesArbitro(datos) {
        if (!datos.observaciones_arbitro || datos.observaciones_arbitro.trim() === '') {
            return;
        }
        this.doc.setFontSize(8);
        this.doc.setFont('helvetica', 'bold');
        this.doc.text('OBSERVACIONES:', this.margin, this.currentY);
        this.currentY += 5;
        this.doc.setFontSize(7);
        this.doc.setFont('helvetica', 'normal');
        const lines = this.doc.splitTextToSize(datos.observaciones_arbitro, this.pageWidth - 2 * this.margin);
        this.doc.text(lines, this.margin, this.currentY);
        this.currentY += lines.length * 4 + 5;
    }
    agregarFirmaArbitro(datos) {
        this.currentY += 10;
        // Línea para firma
        const lineWidth = 80;
        const x = (this.pageWidth - lineWidth) / 2;
        this.doc.setDrawColor(...COLORS.black);
        this.doc.setLineWidth(0.3);
        this.doc.line(x, this.currentY, x + lineWidth, this.currentY);
        this.currentY += 5;
        this.doc.setTextColor(...COLORS.black);
        this.doc.setFontSize(8);
        this.doc.setFont('helvetica', 'bold');
        this.doc.text(datos.arbitro_principal.toUpperCase(), this.pageWidth / 2, this.currentY, { align: 'center' });
        this.currentY += 10;
    }
    agregarFooter() {
        const footerY = this.pageHeight - 15;
        this.doc.setDrawColor(...COLORS.black);
        this.doc.setLineWidth(0.3);
        this.doc.line(this.margin, footerY, this.pageWidth - this.margin, footerY);
        this.doc.setTextColor(...COLORS.darkGray);
        this.doc.setFontSize(6);
        this.doc.setFont('helvetica', 'italic');
        const texto = 'Los Árbitros podrán, discrecionalmente, ampliar el reporte de los hechos o circunstancias del partido, por lo cual dispondrán de un plazo improrrogable de 24 horas contadas a partir de la hora de terminación del partido.';
        const lines = this.doc.splitTextToSize(texto, this.pageWidth - 2 * this.margin);
        this.doc.text(lines, this.pageWidth / 2, footerY + 3, { align: 'center' });
        this.doc.setFontSize(5);
        this.doc.setFont('helvetica', 'normal');
        this.doc.text('*** FIN DE REPORTE ***', this.pageWidth / 2, footerY + 10, { align: 'center' });
    }
}
exports.ActaPartidoPDFGenerator = ActaPartidoPDFGenerator;
