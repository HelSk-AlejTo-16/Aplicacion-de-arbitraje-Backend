"use strict";
// services/pdfGenerator.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActaPartidoPDFGenerator = void 0;
const pdfkit_1 = __importDefault(require("pdfkit"));
const fs_1 = __importDefault(require("fs"));
// Colores corporativos de Bioprode
const COLORS = {
    primary: '#004C6D', // Azul oscuro
    secondary: '#679131', // Verde
    accent: '#F7931E', // Naranja
    lightGray: '#F5F5F5',
    mediumGray: '#E0E0E0',
    darkGray: '#666666',
    text: '#333333',
    white: '#FFFFFF'
};
class ActaPartidoPDFGenerator {
    constructor(logoPath) {
        this.logoPath = logoPath;
        this.margins = { top: 40, bottom: 40, left: 40, right: 40 };
        this.doc = new pdfkit_1.default({
            size: 'LETTER',
            margins: this.margins
        });
        this.pageWidth = this.doc.page.width;
    }
    async generarActa(datos, outputPath) {
        const stream = fs_1.default.createWriteStream(outputPath);
        this.doc.pipe(stream);
        // Página 1: Información general y alineaciones
        this.agregarEncabezado(datos);
        this.agregarInfoPartido(datos);
        this.agregarAlineaciones(datos);
        this.agregarCambios(datos);
        // Página 2: Eventos, tarjetas e incidentes
        this.doc.addPage();
        this.agregarMiniHeader(datos);
        this.agregarResultadoDetallado(datos);
        this.agregarTarjetas(datos);
        this.agregarIncidentes(datos);
        this.agregarCondiciones(datos);
        this.agregarCuerpoTecnico(datos);
        this.agregarFirmaArbitro(datos);
        this.agregarFooter();
        this.doc.end();
        return new Promise((resolve, reject) => {
            stream.on('finish', resolve);
            stream.on('error', reject);
        });
    }
    agregarEncabezado(datos) {
        // Barra superior decorativa con gradiente simulado
        const headerHeight = 120;
        // Fondo azul principal
        this.doc
            .rect(0, 0, this.pageWidth, headerHeight)
            .fill(COLORS.white);
        // Franja verde en la parte inferior del header
        this.doc
            .rect(0, headerHeight - 8, this.pageWidth, 8)
            .fill(COLORS.secondary);
        // Franja naranja delgada
        this.doc
            .rect(0, headerHeight - 4, this.pageWidth, 4)
            .fill(COLORS.accent);
        // Logo centrado sobre el fondo azul
        if (fs_1.default.existsSync(this.logoPath)) {
            const logoWidth = 140;
            const logoX = (this.pageWidth - logoWidth) / 2;
            this.doc.image(this.logoPath, logoX, 20, { width: logoWidth });
        }
        // Posicionar después del header
        this.doc.y = headerHeight + 20;
        // Título principal con fondo
        const titleBoxY = this.doc.y;
        const titleBoxHeight = 35;
        this.doc
            .rect(this.margins.left, titleBoxY, this.pageWidth - this.margins.left - this.margins.right, titleBoxHeight)
            .fill(COLORS.lightGray);
        this.doc
            .fillColor(COLORS.primary)
            .font('Helvetica-Bold')
            .fontSize(18)
            .text('ACTA OFICIAL DE PARTIDO', this.margins.left, titleBoxY + 10, {
            width: this.pageWidth - this.margins.left - this.margins.right,
            align: 'center'
        });
        this.doc.y = titleBoxY + titleBoxHeight + 15;
        // Información de liga y jornada en caja destacada
        const infoBoxY = this.doc.y;
        const infoBoxHeight = 28;
        this.doc
            .rect(this.margins.left, infoBoxY, this.pageWidth - this.margins.left - this.margins.right, infoBoxHeight)
            .fill(COLORS.secondary);
        this.doc
            .fillColor(COLORS.white)
            .font('Helvetica-Bold')
            .fontSize(14)
            .text(`${datos.liga_nombre.toUpperCase()} - JORNADA ${datos.jornada_numero}`, this.margins.left, infoBoxY + 8, {
            width: this.pageWidth - this.margins.left - this.margins.right,
            align: 'center'
        });
        this.doc.y = infoBoxY + infoBoxHeight + 20;
        // Información del arbitraje en tabla
        this.agregarTablaArbitraje(datos);
        this.doc.moveDown(1.5);
    }
    agregarTablaArbitraje(datos) {
        const startY = this.doc.y;
        const tableWidth = this.pageWidth - this.margins.left - this.margins.right;
        const rowHeight = 22;
        // Encabezado de tabla
        this.doc
            .rect(this.margins.left, startY, tableWidth, rowHeight)
            .fill(COLORS.primary);
        this.doc
            .fillColor(COLORS.white)
            .font('Helvetica-Bold')
            .fontSize(10)
            .text('CUERPO ARBITRAL', this.margins.left + 10, startY + 6, {
            width: tableWidth - 20,
            align: 'left'
        });
        let currentY = startY + rowHeight;
        // Filas del cuerpo arbitral
        const arbitros = [
            { cargo: 'ÁRBITRO PRINCIPAL', nombre: datos.arbitro_principal },
            ...(datos.arbitro_asistente_1 ? [{ cargo: 'ÁRBITRO ASISTENTE 1', nombre: datos.arbitro_asistente_1 }] : []),
            ...(datos.arbitro_asistente_2 ? [{ cargo: 'ÁRBITRO ASISTENTE 2', nombre: datos.arbitro_asistente_2 }] : []),
            ...(datos.cuarto_arbitro ? [{ cargo: 'CUARTO ÁRBITRO', nombre: datos.cuarto_arbitro }] : [])
        ];
        arbitros.forEach((arbitro, index) => {
            const bgColor = index % 2 === 0 ? COLORS.white : COLORS.lightGray;
            this.doc
                .rect(this.margins.left, currentY, tableWidth, rowHeight)
                .fill(bgColor);
            this.doc
                .fillColor(COLORS.primary)
                .font('Helvetica-Bold')
                .fontSize(9)
                .text(arbitro.cargo, this.margins.left + 10, currentY + 6, {
                width: 150,
                align: 'left'
            });
            this.doc
                .fillColor(COLORS.text)
                .font('Helvetica')
                .fontSize(9)
                .text(arbitro.nombre, this.margins.left + 170, currentY + 6, {
                width: tableWidth - 180,
                align: 'left'
            });
            currentY += rowHeight;
        });
        // Línea final
        this.doc
            .strokeColor(COLORS.primary)
            .lineWidth(2)
            .moveTo(this.margins.left, currentY)
            .lineTo(this.pageWidth - this.margins.right, currentY)
            .stroke();
        this.doc.y = currentY + 5;
    }
    agregarInfoPartido(datos) {
        const boxY = this.doc.y;
        const boxHeight = 70;
        const boxWidth = this.pageWidth - this.margins.left - this.margins.right;
        // Caja con borde para información del partido
        this.doc
            .roundedRect(this.margins.left, boxY, boxWidth, boxHeight, 5)
            .lineWidth(2)
            .strokeColor(COLORS.accent)
            .stroke();
        // Fondo suave
        this.doc
            .roundedRect(this.margins.left, boxY, boxWidth, boxHeight, 5)
            .fill(COLORS.lightGray);
        const fechaFormateada = datos.fecha.toLocaleDateString('es-MX', {
            weekday: 'long',
            day: '2-digit',
            month: 'long',
            year: 'numeric'
        }).toUpperCase();
        this.doc
            .fillColor(COLORS.primary)
            .font('Helvetica-Bold')
            .fontSize(11)
            .text('INFORMACIÓN DEL ENCUENTRO', this.margins.left + 10, boxY + 10, {
            width: boxWidth - 20,
            align: 'center'
        });
        this.doc
            .fillColor(COLORS.text)
            .font('Helvetica')
            .fontSize(9)
            .text(`${fechaFormateada}`, this.margins.left + 10, boxY + 28, {
            width: boxWidth - 20,
            align: 'center'
        });
        this.doc
            .fontSize(9)
            .text(`Hora de inicio: ${datos.hora_inicio_programada} hrs.`, this.margins.left + 10, boxY + 42, {
            width: boxWidth - 20,
            align: 'center'
        });
        this.doc
            .font('Helvetica-Bold')
            .fillColor(COLORS.secondary)
            .fontSize(9)
            .text(`${datos.estadio_nombre.toUpperCase()} - ${datos.ciudad.toUpperCase()}, ${datos.estado.toUpperCase()}`, this.margins.left + 10, boxY + 54, {
            width: boxWidth - 20,
            align: 'center'
        });
        this.doc.y = boxY + boxHeight + 15;
    }
    agregarAlineaciones(datos) {
        const sectionY = this.doc.y;
        // Título de sección
        this.agregarTituloSeccion('ALINEACIONES', COLORS.primary);
        // VS central decorativo
        const vsY = this.doc.y;
        const centerX = this.pageWidth / 2;
        this.doc
            .circle(centerX, vsY + 100, 30)
            .fill(COLORS.accent);
        this.doc
            .fillColor(COLORS.white)
            .font('Helvetica-Bold')
            .fontSize(16)
            .text('VS', centerX - 15, vsY + 92, {
            width: 30,
            align: 'center'
        });
        const columnWidth = 230;
        const leftColumnX = this.margins.left;
        const rightColumnX = this.pageWidth - this.margins.right - columnWidth;
        // Equipos con cajas decorativas
        this.agregarEquipoBox(datos.equipo_local, leftColumnX, vsY, columnWidth, 'LOCAL');
        this.agregarEquipoBox(datos.equipo_visitante, rightColumnX, vsY, columnWidth, 'VISITANTE');
    }
    agregarEquipoBox(equipo, x, y, width, tipo) {
        // Header del equipo
        const headerHeight = 35;
        const bgColor = tipo === 'LOCAL' ? COLORS.primary : COLORS.secondary;
        this.doc
            .roundedRect(x, y, width, headerHeight, 5)
            .fill(bgColor);
        this.doc
            .fillColor(COLORS.white)
            .font('Helvetica-Bold')
            .fontSize(12)
            .text(equipo.nombre.toUpperCase(), x + 10, y + 5, {
            width: width - 20,
            align: 'center'
        });
        this.doc
            .fontSize(8)
            .text(`(${tipo})`, x + 10, y + 20, {
            width: width - 20,
            align: 'center'
        });
        let currentY = y + headerHeight + 5;
        // Titulares
        this.doc
            .fillColor(COLORS.text)
            .font('Helvetica-Bold')
            .fontSize(9)
            .text('TITULARES', x + 10, currentY);
        currentY += 15;
        equipo.alineacion_titular.forEach((jugador, index) => {
            const rowBg = index % 2 === 0 ? COLORS.white : COLORS.lightGray;
            this.doc
                .rect(x, currentY, width, 18)
                .fill(rowBg);
            // Número en círculo
            this.doc
                .circle(x + 15, currentY + 9, 8)
                .fill(bgColor);
            this.doc
                .fillColor(COLORS.white)
                .font('Helvetica-Bold')
                .fontSize(7)
                .text(jugador.numero.toString(), x + 10, currentY + 5, {
                width: 10,
                align: 'center'
            });
            // Nombre del jugador
            let nombreTexto = jugador.nombre;
            if (jugador.capitan) {
                nombreTexto = `★ ${nombreTexto}`;
            }
            this.doc
                .fillColor(COLORS.text)
                .font('Helvetica')
                .fontSize(7)
                .text(nombreTexto, x + 28, currentY + 3, {
                width: width - 38,
                align: 'left'
            });
            this.doc
                .fillColor(COLORS.darkGray)
                .fontSize(6)
                .text(jugador.posicion, x + 28, currentY + 11, {
                width: width - 38,
                align: 'left'
            });
            currentY += 18;
        });
        currentY += 5;
        // Suplentes
        this.doc
            .fillColor(COLORS.text)
            .font('Helvetica-Bold')
            .fontSize(9)
            .text('SUPLENTES', x + 10, currentY);
        currentY += 15;
        equipo.suplentes.forEach((jugador, index) => {
            this.doc
                .fillColor(COLORS.darkGray)
                .font('Helvetica')
                .fontSize(7)
                .text(`${jugador.numero}. ${jugador.nombre}`, x + 10, currentY, {
                width: width - 20
            });
            currentY += 12;
        });
    }
    agregarCambios(datos) {
        if (datos.cambios_local.length === 0 && datos.cambios_visitante.length === 0) {
            return;
        }
        // Verificar si hay espacio suficiente, si no, nueva página
        if (this.doc.y > 650) {
            this.doc.addPage();
            this.agregarMiniHeader(datos);
        }
        this.agregarTituloSeccion('CAMBIOS REALIZADOS', COLORS.secondary);
        const tableWidth = this.pageWidth - this.margins.left - this.margins.right;
        const columnWidth = tableWidth / 2 - 10;
        const leftX = this.margins.left;
        const rightX = this.margins.left + columnWidth + 20;
        const maxCambios = Math.max(datos.cambios_local.length, datos.cambios_visitante.length);
        let currentY = this.doc.y;
        for (let i = 0; i < maxCambios; i++) {
            if (i < datos.cambios_local.length) {
                this.agregarCambioItem(datos.cambios_local[i], leftX, currentY, columnWidth, COLORS.primary);
            }
            if (i < datos.cambios_visitante.length) {
                this.agregarCambioItem(datos.cambios_visitante[i], rightX, currentY, columnWidth, COLORS.secondary);
            }
            currentY += 28;
        }
        this.doc.y = currentY + 10;
    }
    agregarCambioItem(cambio, x, y, width, color) {
        this.doc
            .roundedRect(x, y, width, 25, 3)
            .lineWidth(1)
            .strokeColor(color)
            .stroke();
        // Minuto en círculo
        this.doc
            .circle(x + 15, y + 12, 10)
            .fill(color);
        this.doc
            .fillColor(COLORS.white)
            .font('Helvetica-Bold')
            .fontSize(7)
            .text(`${cambio.minuto}'`, x + 8, y + 8);
        // Flechas y nombres
        this.doc
            .fillColor(COLORS.text)
            .font('Helvetica')
            .fontSize(7)
            .text(`↓ ${cambio.sale_numero}. ${cambio.sale_nombre}`, x + 30, y + 5, {
            width: width - 35
        });
        this.doc
            .fillColor(COLORS.secondary)
            .fontSize(7)
            .text(`↑ ${cambio.entra_numero}. ${cambio.entra_nombre}`, x + 30, y + 14, {
            width: width - 35
        });
    }
    agregarMiniHeader(datos) {
        const headerHeight = 40;
        this.doc
            .rect(0, 0, this.pageWidth, headerHeight)
            .fill(COLORS.primary);
        this.doc
            .rect(0, headerHeight - 3, this.pageWidth, 3)
            .fill(COLORS.accent);
        this.doc
            .fillColor(COLORS.white)
            .font('Helvetica-Bold')
            .fontSize(12)
            .text(`${datos.liga_nombre} - Jornada ${datos.jornada_numero}`, this.margins.left, 12, {
            width: this.pageWidth - this.margins.left - this.margins.right,
            align: 'center'
        });
        this.doc.y = headerHeight + 20;
    }
    agregarResultadoDetallado(datos) {
        const boxY = this.doc.y;
        const boxHeight = 80;
        const boxWidth = this.pageWidth - this.margins.left - this.margins.right;
        // Caja del marcador
        this.doc
            .roundedRect(this.margins.left, boxY, boxWidth, boxHeight, 5)
            .fill(COLORS.lightGray);
        // Franja superior
        this.doc
            .roundedRect(this.margins.left, boxY, boxWidth, 25, 5)
            .fill(COLORS.primary);
        this.doc
            .fillColor(COLORS.white)
            .font('Helvetica-Bold')
            .fontSize(12)
            .text('RESULTADO FINAL', this.margins.left, boxY + 7, {
            width: boxWidth,
            align: 'center'
        });
        // Marcador grande
        const centerX = this.pageWidth / 2;
        const scoreY = boxY + 40;
        this.doc
            .fillColor(COLORS.primary)
            .font('Helvetica-Bold')
            .fontSize(36)
            .text(datos.goles_local.toString(), this.margins.left, scoreY, {
            width: boxWidth / 2 - 20,
            align: 'right'
        });
        this.doc
            .fillColor(COLORS.darkGray)
            .fontSize(30)
            .text('-', centerX - 10, scoreY + 5);
        this.doc
            .fillColor(COLORS.secondary)
            .font('Helvetica-Bold')
            .fontSize(36)
            .text(datos.goles_visitante.toString(), centerX + 10, scoreY, {
            width: boxWidth / 2 - 20,
            align: 'left'
        });
        // Nombres de equipos
        this.doc
            .fillColor(COLORS.text)
            .font('Helvetica')
            .fontSize(9)
            .text(datos.equipo_local.nombre, this.margins.left + 10, boxY + 30, {
            width: boxWidth / 2 - 30,
            align: 'right'
        });
        this.doc
            .text(datos.equipo_visitante.nombre, centerX + 20, boxY + 30, {
            width: boxWidth / 2 - 30,
            align: 'left'
        });
        this.doc.y = boxY + boxHeight + 15;
    }
    agregarTarjetas(datos) {
        const totalTarjetas = datos.tarjetas_local.length + datos.tarjetas_visitante.length;
        if (totalTarjetas === 0) {
            return;
        }
        this.agregarTituloSeccion('AMONESTACIONES Y EXPULSIONES', COLORS.accent);
        const tableWidth = this.pageWidth - this.margins.left - this.margins.right;
        if (datos.tarjetas_local.length > 0) {
            this.doc
                .fillColor(COLORS.primary)
                .font('Helvetica-Bold')
                .fontSize(10)
                .text(`${datos.equipo_local.nombre.toUpperCase()}`, this.margins.left);
            this.doc.moveDown(0.5);
            datos.tarjetas_local.forEach((tarjeta, index) => {
                this.agregarTarjetaItem(tarjeta, index);
            });
            this.doc.moveDown(1);
        }
        if (datos.tarjetas_visitante.length > 0) {
            this.doc
                .fillColor(COLORS.secondary)
                .font('Helvetica-Bold')
                .fontSize(10)
                .text(`${datos.equipo_visitante.nombre.toUpperCase()}`, this.margins.left);
            this.doc.moveDown(0.5);
            datos.tarjetas_visitante.forEach((tarjeta, index) => {
                this.agregarTarjetaItem(tarjeta, index);
            });
            this.doc.moveDown(1);
        }
    }
    agregarTarjetaItem(tarjeta, index) {
        const itemY = this.doc.y;
        const itemHeight = 35;
        const tableWidth = this.pageWidth - this.margins.left - this.margins.right;
        const bgColor = index % 2 === 0 ? COLORS.white : COLORS.lightGray;
        this.doc
            .rect(this.margins.left, itemY, tableWidth, itemHeight)
            .fill(bgColor);
        // Tarjeta visual
        const cardColor = tarjeta.tipo === 'amarilla' ? '#FFD700' : '#DC143C';
        this.doc
            .roundedRect(this.margins.left + 10, itemY + 8, 12, 18, 2)
            .fill(cardColor);
        // Minuto en círculo
        this.doc
            .circle(this.margins.left + 45, itemY + 17, 12)
            .fill(COLORS.darkGray);
        this.doc
            .fillColor(COLORS.white)
            .font('Helvetica-Bold')
            .fontSize(8)
            .text(`${tarjeta.minuto}'`, this.margins.left + 37, itemY + 12);
        // Información del jugador
        this.doc
            .fillColor(COLORS.text)
            .font('Helvetica-Bold')
            .fontSize(9)
            .text(`#${tarjeta.numero} ${tarjeta.nombre}`, this.margins.left + 65, itemY + 8, {
            width: tableWidth - 80
        });
        this.doc
            .fillColor(COLORS.darkGray)
            .font('Helvetica')
            .fontSize(8)
            .text(tarjeta.motivo, this.margins.left + 65, itemY + 20, {
            width: tableWidth - 80
        });
        this.doc.y = itemY + itemHeight;
    }
    agregarIncidentes(datos) {
        if (!datos.incidentes || datos.incidentes.length === 0) {
            return;
        }
        this.agregarTituloSeccion('INCIDENCIAS', COLORS.accent);
        datos.incidentes.forEach((incidente, index) => {
            const itemY = this.doc.y;
            const tableWidth = this.pageWidth - this.margins.left - this.margins.right;
            this.doc
                .roundedRect(this.margins.left, itemY, tableWidth, 3)
                .lineWidth(1)
                .strokeColor(COLORS.mediumGray)
                .stroke();
            this.doc
                .fillColor(COLORS.primary)
                .font('Helvetica-Bold')
                .fontSize(8)
                .text(`${index + 1}.`, this.margins.left + 10, itemY + 8, {
                width: 20
            });
            this.doc
                .fillColor(COLORS.text)
                .font('Helvetica')
                .fontSize(8)
                .text(incidente, this.margins.left + 30, itemY + 8, {
                width: tableWidth - 40,
                align: 'justify'
            });
            this.doc.moveDown(0.5);
        });
        this.doc.moveDown(1);
    }
    agregarCondiciones(datos) {
        this.agregarTituloSeccion('CONDICIONES DEL PARTIDO', COLORS.secondary);
        const tableWidth = this.pageWidth - this.margins.left - this.margins.right;
        const boxHeight = 80;
        const boxY = this.doc.y;
        this.doc
            .roundedRect(this.margins.left, boxY, tableWidth, boxHeight, 5)
            .fill(COLORS.lightGray);
        const columnWidth = tableWidth / 3 - 10;
        let currentY = boxY + 10;
        // Condiciones en tres columnas
        const condiciones = [
            { label: 'Terreno', valor: datos.estado_terreno || 'No especificado' },
            { label: 'Instalaciones', valor: datos.estado_instalaciones || 'No especificado' },
            { label: 'Público', valor: datos.conducta_publico || 'No especificado' }
        ];
        condiciones.forEach((cond, index) => {
            const x = this.margins.left + 10 + (index * (columnWidth + 15));
            this.doc
                .fillColor(COLORS.primary)
                .font('Helvetica-Bold')
                .fontSize(9)
                .text(cond.label, x, currentY, {
                width: columnWidth
            });
            this.doc
                .fillColor(COLORS.text)
                .font('Helvetica')
                .fontSize(8)
                .text(cond.valor, x, currentY + 15, {
                width: columnWidth
            });
        });
        currentY += 40;
        // Clima si está disponible
        if (datos.condiciones_climaticas) {
            this.doc
                .fillColor(COLORS.primary)
                .font('Helvetica-Bold')
                .fontSize(9)
                .text('Condiciones Climáticas', this.margins.left + 10, currentY);
            const clima = datos.condiciones_climaticas;
            const climaTexto = `${clima.clima || 'N/A'} - ${clima.temperatura || 'N/A'}°C`;
            this.doc
                .fillColor(COLORS.text)
                .font('Helvetica')
                .fontSize(8)
                .text(climaTexto, this.margins.left + 10, currentY + 12);
        }
        this.doc.y = boxY + boxHeight + 15;
    }
    agregarCuerpoTecnico(datos) {
        this.agregarTituloSeccion('CUERPO TÉCNICO', COLORS.primary);
        const tableWidth = (this.pageWidth - this.margins.left - this.margins.right) / 2 - 10;
        const leftX = this.margins.left;
        const rightX = this.pageWidth / 2 + 10;
        const currentY = this.doc.y;
        // Local
        this.doc
            .roundedRect(leftX, currentY, tableWidth, 50, 5)
            .fill(COLORS.lightGray);
        this.doc
            .fillColor(COLORS.primary)
            .font('Helvetica-Bold')
            .fontSize(9)
            .text(datos.equipo_local.nombre.toUpperCase(), leftX + 10, currentY + 8, {
            width: tableWidth - 20,
            align: 'center'
        });
        this.doc
            .fillColor(COLORS.text)
            .font('Helvetica')
            .fontSize(8)
            .text(datos.equipo_local.cuerpo_tecnico.dt_nombre || 'No especificado', leftX + 10, currentY + 25, {
            width: tableWidth - 20,
            align: 'center'
        });
        this.doc
            .fillColor(COLORS.darkGray)
            .fontSize(7)
            .text(datos.equipo_local.cuerpo_tecnico.dt_cargo || 'DT', leftX + 10, currentY + 37, {
            width: tableWidth - 20,
            align: 'center'
        });
        // Visitante
        this.doc
            .roundedRect(rightX, currentY, tableWidth, 50, 5)
            .fill(COLORS.lightGray);
        this.doc
            .fillColor(COLORS.secondary)
            .font('Helvetica-Bold')
            .fontSize(9)
            .text(datos.equipo_visitante.nombre.toUpperCase(), rightX + 10, currentY + 8, {
            width: tableWidth - 20,
            align: 'center'
        });
        this.doc
            .fillColor(COLORS.text)
            .font('Helvetica')
            .fontSize(8)
            .text(datos.equipo_visitante.cuerpo_tecnico.dt_nombre || 'No especificado', rightX + 10, currentY + 25, {
            width: tableWidth - 20,
            align: 'center'
        });
        this.doc
            .fillColor(COLORS.darkGray)
            .fontSize(7)
            .text(datos.equipo_visitante.cuerpo_tecnico.dt_cargo || 'DT', rightX + 10, currentY + 37, {
            width: tableWidth - 20,
            align: 'center'
        });
        this.doc.y = currentY + 65;
    }
    agregarFirmaArbitro(datos) {
        const boxY = this.doc.y;
        const boxWidth = 300;
        const boxHeight = 80;
        const centerX = (this.pageWidth - boxWidth) / 2;
        this.doc
            .roundedRect(centerX, boxY, boxWidth, boxHeight, 5)
            .lineWidth(2)
            .strokeColor(COLORS.primary)
            .stroke();
        this.doc
            .fillColor(COLORS.primary)
            .font('Helvetica-Bold')
            .fontSize(9)
            .text('FIRMA DEL ÁRBITRO PRINCIPAL', centerX + 10, boxY + 10, {
            width: boxWidth - 20,
            align: 'center'
        });
        // Línea para firma
        this.doc
            .moveTo(centerX + 30, boxY + 50)
            .lineTo(centerX + boxWidth - 30, boxY + 50)
            .strokeColor(COLORS.darkGray)
            .lineWidth(1)
            .stroke();
        this.doc
            .fillColor(COLORS.text)
            .font('Helvetica')
            .fontSize(8)
            .text(datos.arbitro_principal.toUpperCase(), centerX + 10, boxY + 55, {
            width: boxWidth - 20,
            align: 'center'
        });
        this.doc.y = boxY + boxHeight + 10;
    }
    agregarFooter() {
        const footerY = this.doc.page.height - 60;
        // Línea decorativa
        this.doc
            .moveTo(this.margins.left, footerY)
            .lineTo(this.pageWidth - this.margins.right, footerY)
            .strokeColor(COLORS.accent)
            .lineWidth(2)
            .stroke();
        // Texto del footer
        this.doc
            .fillColor(COLORS.darkGray)
            .font('Helvetica')
            .fontSize(7)
            .text('Documento generado por BIOPRODE - Sistema de Gestión Deportiva', this.margins.left, footerY + 10, {
            width: this.pageWidth - this.margins.left - this.margins.right,
            align: 'center'
        });
        this.doc
            .fontSize(6)
            .text(`Fecha de generación: ${new Date().toLocaleDateString('es-MX', {
            day: '2-digit',
            month: 'long',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        })}`, this.margins.left, footerY + 20, {
            width: this.pageWidth - this.margins.left - this.margins.right,
            align: 'center'
        });
    }
    agregarTituloSeccion(titulo, color) {
        const y = this.doc.y;
        const width = this.pageWidth - this.margins.left - this.margins.right;
        // Línea decorativa izquierda
        this.doc
            .rect(this.margins.left, y, 5, 20)
            .fill(color);
        this.doc
            .fillColor(color)
            .font('Helvetica-Bold')
            .fontSize(11)
            .text(titulo, this.margins.left + 15, y + 5, {
            width: width - 15
        });
        this.doc.y = y + 25;
    }
}
exports.ActaPartidoPDFGenerator = ActaPartidoPDFGenerator;
