/**
 * ============================================================
 *  BIOPRODE — Importador masivo de jugadores desde Excel
 * ============================================================
 *  Coloca este archivo en:
 *    src/scripts/importar-jugadores.ts
 *
 *  Instala la dependencia extra (una sola vez):
 *    npm install xlsx
 *    npm install --save-dev @types/xlsx
 *
 *  Ejecución:
 *    npx ts-node src/scripts/importar-jugadores.ts
 *
 *  El script pedirá en consola:
 *    1. Ruta al archivo Excel (.xlsx)
 *    2. Ruta al archivo Excel
 * ============================================================
 */

import * as readline from 'readline';
import * as XLSX from 'xlsx';
import * as path from 'path';
import * as fs from 'fs';
import * as bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import * as dotenv from 'dotenv';

// Carga el .env del proyecto (busca desde la raíz del backend)
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// ── Modelos del proyecto ──────────────────────────────────────
// Ajusta las rutas según tu estructura real
import Usuario from '../models/BD/Usuario.model';
import Equipo  from '../models/BD/Equipo';
import Categoria from '../models/BD/Categoria';
import JugadorEquipo from '../models/BD/relation/JugadorEquipo.model';

// ── Tipos del proyecto ────────────────────────────────────────
import { CategoriaAutoService } from '../services/categoria/get/findCategoriaAuto.service';

// ─── Colores ANSI ─────────────────────────────────────────────
const C = {
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
  red:    '\x1b[31m',
  green:  '\x1b[32m',
  yellow: '\x1b[33m',
  cyan:   '\x1b[36m',
  gray:   '\x1b[90m',
} as const;

const log = {
  info:    (m: string) => console.log(`${C.cyan}ℹ${C.reset}  ${m}`),
  ok:      (m: string) => console.log(`${C.green}✔${C.reset}  ${m}`),
  warn:    (m: string) => console.log(`${C.yellow}⚠${C.reset}  ${m}`),
  error:   (m: string) => console.log(`${C.red}✘${C.reset}  ${m}`),
  section: (m: string) => console.log(`\n${C.bold}${C.cyan}──── ${m} ────${C.reset}\n`),
  row:     (i: number, m: string) => console.log(`  ${C.gray}[${i}]${C.reset} ${m}`),
};

// ─── Interface readline ───────────────────────────────────────
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q: string): Promise<string> =>
  new Promise(res => rl.question(`${C.bold}${q}${C.reset} `, res));

// ════════════════════════════════════════════════════════════════
//  TIPOS LOCALES
// ════════════════════════════════════════════════════════════════

interface FilaExcel {
  [key: string]: string | number | null | undefined;
}

interface NombreParseado {
  nombre:    string;
  apellido_p: string;
  apellido_m: string;
}

interface CategoriaRef {
  id_categoria:     mongoose.Types.ObjectId | null;
  nombre_categoria: string;
}

interface ErrorImport {
  fila:   number;
  nombre: string;
  motivo: string;
}

// ════════════════════════════════════════════════════════════════
//  UTILIDADES
// ════════════════════════════════════════════════════════════════

/**
 * Normaliza el sexo de la celda Excel al enum del modelo ('H' | 'F').
 * Acepta: H, M, F, masculino, femenino, hombre, mujer, male, female.
 */
function normalizarSexo(raw: unknown): 'H' | 'F' | null {
  if (!raw) return null;
  const s = String(raw).trim().toUpperCase();
  if (['H', 'MASCULINO', 'HOMBRE', 'MALE'].includes(s)) return 'H';
  if (['M', 'F', 'FEMENINO', 'MUJER', 'FEMALE'].includes(s)) return 'F';
  return null;
}

/**
 * Parsea la fecha del Excel. Acepta:
 *   - Número serial de Excel (e.g. 45000)
 *   - String "YYYY-MM-DD", "DD/MM/YYYY", "D/M/YY", etc.
 */
function parsearFecha(raw: unknown): Date | null {
  if (raw === null || raw === undefined || raw === '') return null;

  // Número serial de Excel
  if (typeof raw === 'number') {
    const parsed = XLSX.SSF.parse_date_code(raw);
    return new Date(parsed.y, parsed.m - 1, parsed.d);
  }

  const s = String(raw).trim();

  // ISO: YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return new Date(s);

  // DD/MM/YYYY, D/M/YY, DD-MM-YYYY, etc.
  const partes = s.split(/[\/\-\.]/);
  if (partes.length === 3) {
    const nums = partes.map(Number);
    if (partes[0].length === 4) {
      // YYYY/MM/DD
      return new Date(nums[0], nums[1] - 1, nums[2]);
    }
    // DD/MM/YYYY o DD/MM/YY
    let anio = nums[2];
    if (anio < 100) anio += anio < 30 ? 2000 : 1900;
    return new Date(anio, nums[1] - 1, nums[0]);
  }

  return null;
}

/**
 * Parsea el nombre completo de la celda.
 *
 * Formatos soportados:
 *   "Nombre Apellido1 Apellido2"     → más común
 *   "Apellido1 Apellido2, Nombre"    → formato coma
 *   "Nombre Apellido"                → sin apellido materno
 */
function parsearNombre(raw: unknown): NombreParseado {
  const fallback: NombreParseado = { nombre: 'Desconocido', apellido_p: 'Desconocido', apellido_m: '' };
  if (!raw) return fallback;

  const s = String(raw).trim();

  // Formato "Apellido1 Apellido2, Nombre"
  if (s.includes(',')) {
    const [apellidos, nombres] = s.split(',').map(p => p.trim());
    const partes = apellidos.split(/\s+/);
    return {
      nombre:    nombres || 'Desconocido',
      apellido_p: partes[0] || 'Desconocido',
      apellido_m: partes.slice(1).join(' ') || '',
    };
  }

  const partes = s.split(/\s+/).filter(Boolean);
  if (partes.length === 1) return { nombre: partes[0], apellido_p: 'Desconocido', apellido_m: '' };
  if (partes.length === 2) return { nombre: partes[0], apellido_p: partes[1],      apellido_m: '' };
  if (partes.length === 3) return { nombre: partes[0], apellido_p: partes[1],      apellido_m: partes[2] };

  // 4+ palabras: las últimas 2 son apellidos, el resto es nombre compuesto
  return {
    nombre:    partes.slice(0, partes.length - 2).join(' '),
    apellido_p: partes[partes.length - 2],
    apellido_m: partes[partes.length - 1],
  };
}

/**
 * Genera una CURP sintética cuando no se tiene la real.
 * No es válida para trámites de gobierno; sólo para la BD interna.
 *
 * Estructura: AAAA AAMMDD S EE CCC YY D
 *   - AAAA: Ap1[0] + vocal interna Ap1 + Ap2[0] + Nombre[0]
 *   - AAMMDD: fecha de nacimiento
 *   - S: H / M
 *   - EE: estado (GJ = Guanajuato por defecto)
 *   - CCC: 3 consonantes internas del nombre
 *   - YY: año de generación
 *   - D: dígito verificador (0)
 */
function generarCURP(
  nombre:    string,
  apellidoP: string,
  apellidoM: string,
  fechaNac:  Date,
  sexo:      'H' | 'F',
): string {
  const clean = (s: string): string =>
    (s || 'X')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[^A-Z]/g, '');

  const n  = clean(nombre);
  const ap = clean(apellidoP);
  const am = clean(apellidoM);

  const vocalInternaAP = (ap.slice(1).match(/[AEIOU]/) ?? ['X'])[0];

  const yy = String(fechaNac.getFullYear()).slice(2);
  const mm = String(fechaNac.getMonth() + 1).padStart(2, '0');
  const dd = String(fechaNac.getDate()).padStart(2, '0');

  const consNombre = n.slice(1).replace(/[AEIOU]/g, '').padEnd(3, 'X').slice(0, 3);

  const letra1     = ap[0]  || 'X';
  const letra2     = vocalInternaAP;
  const letra3     = am[0]  || 'X';
  const letra4     = n[0]   || 'X';
  const sexoLetra  = sexo === 'H' ? 'H' : 'M';
  const estado     = 'GJ';   // Guanajuato
  const genAnio    = String(new Date().getFullYear()).slice(2);

  return `${letra1}${letra2}${letra3}${letra4}${yy}${mm}${dd}${sexoLetra}${estado}${consNombre}${genAnio}0`;
}

/**
 * Genera un id_usuario estilo "PAR-NOM001-APE##",
 * igual que IdentificadorGenerator del backend.
 */
function generarIdUsuario(nombre: string, apellidoP: string, fechaNac: Date): string {
  const clean = (s: string): string =>
    (s || 'X')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[^A-Z]/g, '')
      .slice(0, 3)
      .padEnd(3, 'X');

  const n  = clean(nombre);
  const ap = clean(apellidoP);
  const yy = String(fechaNac.getFullYear()).slice(2);
  const seq = String(Math.floor(Math.random() * 900) + 100);

  return `PAR-${n}${seq}-${ap}${yy}`;
}

/**
 * Busca la primera columna cuyo nombre contenga alguno de los candidatos.
 */
function encontrarColumna(columnas: string[], ...candidatos: string[]): string | null {
  return columnas.find(c =>
    candidatos.some(cand => c.trim().toLowerCase().includes(cand.toLowerCase()))
  ) ?? null;
}

// ════════════════════════════════════════════════════════════════
//  LÓGICA PRINCIPAL
// ════════════════════════════════════════════════════════════════

async function importar(archivoExcel: string): Promise<void> {

  // ── 1. Validar que el archivo existe ─────────────────────────
  const rutaAbsoluta = path.resolve(archivoExcel);
  if (!fs.existsSync(rutaAbsoluta)) {
    log.error(`Archivo no encontrado: ${rutaAbsoluta}`);
    process.exit(1);
  }

  // ── 2. Leer Excel ─────────────────────────────────────────────
  log.info(`Leyendo Excel: ${rutaAbsoluta}`);
  const wb    = XLSX.readFile(rutaAbsoluta);
  const ws    = wb.Sheets[wb.SheetNames[0]];
  const filas = XLSX.utils.sheet_to_json<FilaExcel>(ws, { defval: '' });

  if (filas.length === 0) {
    log.error('El Excel está vacío o no tiene datos en la primera hoja.');
    process.exit(1);
  }
  log.ok(`${filas.length} fila(s) encontrada(s) en la hoja "${wb.SheetNames[0]}"`);

  // ── 3. Detección de columnas ──────────────────────────────────
  const columnas      = Object.keys(filas[0]);
  const colNombre     = encontrarColumna(columnas, 'nombre', 'jugador', 'player');
  const colNacim      = encontrarColumna(columnas, 'nacimiento', 'fecha', 'birth', 'nacim');
  const colCat        = encontrarColumna(columnas, 'categoría', 'categoria', 'category', 'cat');
  const colSexo       = encontrarColumna(columnas, 'sexo', 'género', 'genero', 'gender', 'sex');
  const colIdEquipo   = encontrarColumna(columnas, 'id_equipo', 'idequipo', 'equipo_id', 'equipoid');
  const colClaveOrg   = encontrarColumna(columnas, 'clave_organizacion', 'clave_org', 'claveorg', 'clave organizacion', 'organizacion');

  log.section('Mapeo de columnas');
  console.log(`  Nombre              → ${C.yellow}${colNombre   ?? '⚠ NO ENCONTRADA'}${C.reset}`);
  console.log(`  Nacimiento          → ${C.yellow}${colNacim    ?? '⚠ NO ENCONTRADA'}${C.reset}`);
  console.log(`  Categoría           → ${C.yellow}${colCat      ?? 'se calculará automáticamente'}${C.reset}`);
  console.log(`  Sexo                → ${C.yellow}${colSexo     ?? '⚠ NO ENCONTRADA'}${C.reset}`);
  console.log(`  id_equipo           → ${C.yellow}${colIdEquipo ?? '⚠ NO ENCONTRADA'}${C.reset}`);
  console.log(`  clave_organizacion  → ${C.yellow}${colClaveOrg ?? '⚠ NO ENCONTRADA'}${C.reset}`);

  if (!colNombre || !colNacim || !colSexo || !colIdEquipo || !colClaveOrg) {
    log.error('Faltan columnas obligatorias (Nombre, Nacimiento, Sexo, id_equipo, clave_organizacion). Revisa el Excel.');
    process.exit(1);
  }

  // ── 5. Confirmación ───────────────────────────────────────────
  console.log('');
  const confirmar = await ask(`¿Procesar ${filas.length} jugador(es)? (s/n):`);
  if (!['s', 'si', 'sí', 'y', 'yes'].includes(confirmar.toLowerCase().trim())) {
    log.warn('Operación cancelada.');
    process.exit(0);
  }

  // ── 6. Cache de equipos (para no consultar MongoDB por cada fila) ──
  // Mapa: idEquipo (string) → objeto equipo + lista de números libres + índice actual
  const equipoCache = new Map<string, {
    equipo: any;
    numerosLibres: number[];
    indiceCamiseta: number;
  }>();

  const getEquipoData = async (idEquipo: string) => {
    if (equipoCache.has(idEquipo)) return equipoCache.get(idEquipo)!;

    if (!mongoose.Types.ObjectId.isValid(idEquipo)) {
      throw new Error(`ID de equipo inválido: ${idEquipo}`);
    }
    const equipo = await Equipo.findById(idEquipo);
    if (!equipo) throw new Error(`Equipo no encontrado: ${idEquipo}`);

    const ocupadosActivos = new Set(
      (equipo.numeros_camiseta.ocupados as any[])
        .filter(o => o.estado === 'activo')
        .map(o => o.numero as number)
    );
    const retirados = new Set(equipo.numeros_camiseta.numeros_retirados as number[]);
    const numerosLibres = (equipo.numeros_camiseta.disponibles as number[])
      .filter(n => !ocupadosActivos.has(n) && !retirados.has(n))
      .sort((a, b) => a - b);

    const entry = { equipo, numerosLibres, indiceCamiseta: 0 };
    equipoCache.set(idEquipo, entry);
    log.ok(`Equipo cargado: ${equipo.nombre_equipo} (${numerosLibres.length} números disponibles)`);
    return entry;
  };

  // ── 7. Hash de contraseña por defecto ─────────────────────────
  const PASSWORD_DEFECTO = 'Bioprode2025!';
  const passwordHash     = await bcrypt.hash(PASSWORD_DEFECTO, 12);

  log.section('Importando jugadores');

  const resultados = { ok: 0, error: 0, omitidos: 0 };
  const errores: ErrorImport[] = [];

  // ── 8. Procesar cada fila ─────────────────────────────────────
  for (let i = 0; i < filas.length; i++) {
    const fila   = filas[i];
    const numFila = i + 2;  // +2 porque la fila 1 es el encabezado

    try {
      // Parseo básico ────────────────────────────────────────────
      const { nombre, apellido_p, apellido_m } = parsearNombre(fila[colNombre]);
      const fechaNac = parsearFecha(fila[colNacim]);
      const sexo     = normalizarSexo(fila[colSexo]);

      if (!fechaNac) {
        log.warn(`Fila ${numFila}: fecha inválida ("${fila[colNacim]}") — omitido.`);
        resultados.omitidos++;
        continue;
      }
      if (!sexo) {
        log.warn(`Fila ${numFila}: sexo inválido ("${fila[colSexo]}") — omitido.`);
        resultados.omitidos++;
        continue;
      }

      // id_equipo y clave_organizacion desde la fila ────────────
      const idEquipoFila   = String(fila[colIdEquipo!] ?? '').trim();
      const claveOrgFila   = String(fila[colClaveOrg!] ?? '').trim();

      if (!idEquipoFila || !claveOrgFila) {
        log.warn(`Fila ${numFila}: id_equipo o clave_organizacion vacíos — omitido.`);
        resultados.omitidos++;
        continue;
      }

      // Cargar equipo (usa caché para no repetir queries) ────────
      let equipoData: { equipo: any; numerosLibres: number[]; indiceCamiseta: number };
      try {
        equipoData = await getEquipoData(idEquipoFila);
      } catch (e: any) {
        log.warn(`Fila ${numFila}: ${e.message} — omitido.`);
        resultados.omitidos++;
        continue;
      }
      const { equipo } = equipoData;

      // Número de camiseta ───────────────────────────────────────
      if (equipoData.indiceCamiseta >= equipoData.numerosLibres.length) {
        const msg = `Sin números disponibles en equipo ${equipo.nombre_equipo}`;
        log.error(`Fila ${numFila}: ${msg}`);
        resultados.error++;
        errores.push({ fila: numFila, nombre: String(fila[colNombre!] ?? '?'), motivo: msg });
        continue;
      }
      const numeroCamiseta = equipoData.numerosLibres[equipoData.indiceCamiseta++];

      // Categoría automática (reutiliza CategoriaAutoService) ────
      const datosParaCategoria = {
        datos_personales: {
          fecha_nacimiento: fechaNac,
          sexo,             // 'H' | 'F'  — CategoriaAutoService lo normaliza internamente
        },
        categoria: colCat && fila[colCat]
          ? { id_categoria: null, nombre_categoria: String(fila[colCat]).trim() }
          : undefined,
      };

      let categoria: CategoriaRef = { id_categoria: null, nombre_categoria: 'Sin categoría' };

      try {
        const cat = await CategoriaAutoService.encontrarCategoriaAuto(datosParaCategoria);
        if (cat) {
          categoria = cat as CategoriaRef;
        } else if (colCat && fila[colCat]) {
          log.warn(`Fila ${numFila}: categoría no encontrada en BD, usando valor del Excel: "${fila[colCat]}"`);
          categoria = { id_categoria: null, nombre_categoria: String(fila[colCat]).trim() };
        }
      } catch {
        if (colCat && fila[colCat]) {
          categoria = { id_categoria: null, nombre_categoria: String(fila[colCat]).trim() };
        }
      }

      // CURP sintética única ────────────────────────────────────
      const curpBase = generarCURP(nombre, apellido_p, apellido_m, fechaNac, sexo);
      let curpFinal  = curpBase;
      let intento    = 0;
      while (await Usuario.exists({ 'datos_personales.curp': curpFinal })) {
        curpFinal = `${curpBase}${++intento}`;
      }

      // id_usuario único ────────────────────────────────────────
      let idUsuario = generarIdUsuario(nombre, apellido_p, fechaNac);
      while (await Usuario.exists({ id_usuario: idUsuario })) {
        idUsuario = generarIdUsuario(nombre, apellido_p, fechaNac);
      }

      // Crear Usuario ───────────────────────────────────────────
      // Los campos no personales se copian del documento de referencia
      // para cumplir todas las validaciones del schema.
      const nuevoUsuario = new Usuario({
        tipo:               'participante',
        clave_organizacion:  claveOrgFila,
        id_usuario:          idUsuario,

        // ── Datos personales: solo los que vienen del Excel son reales,
        //    el resto son defaults del doc de referencia ──────────────
        datos_personales: {
          nombre,
          apellido_p,
          apellido_m,
          fecha_nacimiento: fechaNac,
          curp:             curpFinal,
          sexo,
          foto:             'base64_placeholder',
          lugar_nacimiento: 'Dolores Hidalgo',
          lugar_residencia: {
            cp:        '37800',
            calle:     '',
            colonia:   '',
            municipio: 'Dolores Hidalgo',
            estado:    'Guanajuato',
            pais:      'México',
          },
          contraseña: passwordHash,
        },

        configuracion: {
          notificaciones_email: true,
          tema_oscuro:          false,
          idioma:               'es',
        },

        configuracion_seguridad: {
          debe_cambiar_contraseña: true,
          // ultima_actualizacion_pass no estaba en el doc de referencia → omitida
        },

        datos_especificos: {
          equipo_actual: {
            id_equipo:    equipo._id,
            nombre_equipo: equipo.nombre_equipo,
            estado:        'activo',
          },
          documentos: {
            permiso_tutor:      '',
            boleta_calificacion:'',
            RUA:                '',
            ine_tutor:          '',
            acta_nacimiento:    '',
          },
          datos_tutor: {
            nombre_completo: '',
            telefono:        '',
            correo:          '',
            parentesco:      '',
          },
          categoria,
          estadisticas_generales: {
            total_partidos_jugados:   0,
            total_goles:              0,
            total_asistencias:        0,
            total_faltas:             0,
            total_tarjetas_amarillas: 0,
            total_tarjetas_rojas:     0,
            minutos_jugados:          0,
          },
          estado: 'activo',
        },

        estado: 'activo',
      });

      await nuevoUsuario.save();

      // Crear JugadorEquipo ──────────────────────────────────────
      const jugadorEquipo = new JugadorEquipo({
        id_jugador:        nuevoUsuario._id,
        id_equipo:         equipo._id,
        fecha_inscripcion: new Date(),
        estado:            'activo',
        configuracion: {
          posicion_principal:    'Sin asignar',
          posiciones_secundarias:[],
          numero_camiseta:       numeroCamiseta,
          pie_dominante:         'derecho',
        },
        estadisticas: {
          partidos_jugados:   0,
          goles:              0,
          asistencias:        0,
          faltas:             0,
          tarjetas_amarillas: 0,
          tarjetas_rojas:     0,
          minutos_jugados:    0,
        },
        historial_numeros: [{
          numero:           numeroCamiseta,
          temporada:        String(new Date().getFullYear()),
          fecha_asignacion: new Date(),
        }],
      });

      await jugadorEquipo.save();

      // Actualizar numeros_camiseta del equipo ───────────────────
      // (igual que JugadorEquipoService.altaJugadorEquipo)
      await Equipo.findByIdAndUpdate(equipo._id, {
        $pull: { 'numeros_camiseta.disponibles': numeroCamiseta },
      });
      await Equipo.findByIdAndUpdate(equipo._id, {
        $push: {
          'numeros_camiseta.ocupados': {
            numero:           numeroCamiseta,
            id_jugador:       nuevoUsuario._id,
            fecha_asignacion: new Date(),
            estado:           'activo',
          },
        },
      });

      log.row(
        numFila,
        `${C.green}OK${C.reset}  ${nombre} ${apellido_p} ${apellido_m}` +
        `  |  #${numeroCamiseta}` +
        `  |  ${categoria.nombre_categoria}` +
        `  |  ${curpFinal}`,
      );
      resultados.ok++;

    } catch (err: any) {
      const motivo = err?.message ?? String(err);
      log.row(numFila, `${C.red}ERROR${C.reset}  ${fila[colNombre] ?? '?'} → ${motivo}`);
      errores.push({ fila: numFila, nombre: String(fila[colNombre] ?? '?'), motivo });
      resultados.error++;
    }
  }

  // ── 9. Resumen ────────────────────────────────────────────────
  log.section('Resumen');
  console.log(`  ${C.green}✔ Importados  : ${resultados.ok}${C.reset}`);
  if (resultados.omitidos > 0)
    console.log(`  ${C.yellow}⚠ Omitidos    : ${resultados.omitidos}${C.reset}`);
  if (resultados.error > 0) {
    console.log(`  ${C.red}✘ Con error   : ${resultados.error}${C.reset}`);
    console.log(`\n  ${C.bold}Detalle:${C.reset}`);
    errores.forEach(e => console.log(`    Fila ${e.fila} | ${e.nombre} | ${e.motivo}`));
  }

  // Estado final por equipo procesado
  if (equipoCache.size > 0) {
    console.log('');
    for (const [idEq, { equipo: eq }] of equipoCache.entries()) {
      const eqFinal = await Equipo.findById(idEq).lean();
      if (eqFinal) {
        const activos = (eqFinal.numeros_camiseta.ocupados as any[])
          .filter(o => o.estado === 'activo').length;
        console.log(`  ${eq.nombre_equipo}: ${activos} jugadores activos, ${eqFinal.numeros_camiseta.disponibles.length} números libres`);
      }
    }
  }

  // Guardar log de errores si hay
  if (errores.length > 0) {
    const logPath = path.join(path.dirname(path.resolve(archivoExcel)), 'errores_importacion.json');
    fs.writeFileSync(logPath, JSON.stringify(errores, null, 2), 'utf8');
    log.info(`Log de errores guardado en: ${logPath}`);
  }
}

// ════════════════════════════════════════════════════════════════
//  PUNTO DE ENTRADA
// ════════════════════════════════════════════════════════════════

async function main(): Promise<void> {
  console.log(`\n${C.bold}${C.cyan}╔══════════════════════════════════════════════╗`);
  console.log(`║   BIOPRODE — Importador masivo de jugadores  ║`);
  console.log(`╚══════════════════════════════════════════════╝${C.reset}\n`);

  // URI desde .env (MONGODB_URI o MONGO_URI)
  const mongoUri = process.env.MONGODB_URI ?? process.env.MONGO_URI ?? '';
  if (!mongoUri) {
    log.error('No se encontró MONGODB_URI en el archivo .env');
    rl.close();
    process.exit(1);
  }
  log.info(`Usando BD: ${mongoUri}`);

  const archivoExcel = await ask('Ruta al archivo Excel (.xlsx):');

  if (!archivoExcel.trim()) {
    log.error('La ruta al archivo es obligatoria.');
    rl.close();
    process.exit(1);
  }

  log.info('Conectando a MongoDB…');
  try {
    await mongoose.connect(mongoUri.trim(), { serverSelectionTimeoutMS: 8000 });
    log.ok('Conectado');
  } catch (err: any) {
    log.error(`No se pudo conectar: ${err.message}`);
    rl.close();
    process.exit(1);
  }

  try {
    await importar(archivoExcel.trim());
  } finally {
    await mongoose.disconnect();
    log.info('Conexión cerrada.');
    rl.close();
  }
}

main().catch(err => {
  log.error(`Error inesperado: ${err?.message ?? err}`);
  console.error(err);
  process.exit(1);
});