// scripts/seed-catalogos-arbitraje.ts
import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import CatalogoFalta from '../models/BD/catalogos/catalogoFalta';
import CatalogoTarjeta from '../models/BD/catalogos/catalogoTarjeta';

// ============================================
// CATÁLOGO DE TIPOS DE FALTA
// ============================================

const tiposFalta = [
  // Faltas Leves
  {
    codigo: 'CARGA_ILEGAL',
    nombre: 'Carga ilegal',
    descripcion: 'Cargar al adversario de forma imprudente',
    gravedad: 'leve',
    requiere_tarjeta: false,
    tarjeta_sugerida: 'ninguna',
    orden: 1
  },
  {
    codigo: 'ZANCADILLA',
    nombre: 'Zancadilla',
    descripcion: 'Poner zancadilla o intentar poner zancadilla a un adversario',
    gravedad: 'leve',
    requiere_tarjeta: false,
    tarjeta_sugerida: 'ninguna',
    orden: 2
  },
  {
    codigo: 'EMPUJON',
    nombre: 'Empujón',
    descripcion: 'Empujar a un adversario',
    gravedad: 'leve',
    requiere_tarjeta: false,
    tarjeta_sugerida: 'ninguna',
    orden: 3
  },
  {
    codigo: 'SUJETAR',
    nombre: 'Sujetar al rival',
    descripcion: 'Sujetar a un adversario impidiéndole el movimiento',
    gravedad: 'leve',
    requiere_tarjeta: false,
    tarjeta_sugerida: 'ninguna',
    orden: 4
  },
  {
    codigo: 'OBSTRUCCION',
    nombre: 'Obstrucción',
    descripcion: 'Impedir el avance de un adversario con contacto físico',
    gravedad: 'leve',
    requiere_tarjeta: false,
    tarjeta_sugerida: 'ninguna',
    orden: 5
  },
  {
    codigo: 'PATADA',
    nombre: 'Patada',
    descripcion: 'Dar una patada o intentar dar una patada a un adversario',
    gravedad: 'leve',
    requiere_tarjeta: false,
    tarjeta_sugerida: 'ninguna',
    orden: 6
  },
  {
    codigo: 'GOLPEAR',
    nombre: 'Golpear',
    descripcion: 'Golpear o intentar golpear a un adversario',
    gravedad: 'leve',
    requiere_tarjeta: false,
    tarjeta_sugerida: 'ninguna',
    orden: 7
  },

  // Faltas Moderadas
  {
    codigo: 'ENTRADA_TEMERARIA',
    nombre: 'Entrada temeraria',
    descripcion: 'Realizar una entrada de manera temeraria',
    gravedad: 'moderada',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'amarilla',
    orden: 10
  },
  {
    codigo: 'PATADA_TEMERARIA',
    nombre: 'Patada temeraria',
    descripcion: 'Dar una patada a un adversario de manera temeraria',
    gravedad: 'moderada',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'amarilla',
    orden: 11
  },
  {
    codigo: 'ZANCADILLA_TEMERARIA',
    nombre: 'Zancadilla temeraria',
    descripcion: 'Poner una zancadilla a un adversario de manera temeraria',
    gravedad: 'moderada',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'amarilla',
    orden: 12
  },
  {
    codigo: 'CARGA_TEMERARIA',
    nombre: 'Carga temeraria',
    descripcion: 'Cargar a un adversario de manera temeraria',
    gravedad: 'moderada',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'amarilla',
    orden: 13
  },
  {
    codigo: 'GOLPE_TEMERARIO',
    nombre: 'Golpe temerario',
    descripcion: 'Dar un golpe a un adversario de manera temeraria',
    gravedad: 'moderada',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'amarilla',
    orden: 14
  },
  {
    codigo: 'FALTA_TACTICA',
    nombre: 'Falta táctica',
    descripcion: 'Falta cometida para frustrar un ataque prometedor',
    gravedad: 'moderada',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'amarilla',
    orden: 15
  },
  {
    codigo: 'MANO_ATAQUE_PROMETEDOR',
    nombre: 'Mano en ataque prometedor',
    descripcion: 'Tocar el balón con la mano para obstaculizar o impedir un ataque prometedor',
    gravedad: 'moderada',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'amarilla',
    orden: 16
  },
  {
    codigo: 'SIMULACION',
    nombre: 'Simulación',
    descripcion: 'Simular una falta o lesión para engañar al árbitro',
    gravedad: 'moderada',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'amarilla',
    orden: 17
  },

  // Faltas Graves
  {
    codigo: 'ENTRADA_FUERZA_EXCESIVA',
    nombre: 'Entrada con fuerza excesiva',
    descripcion: 'Realizar una entrada con uso de fuerza excesiva estando el balón en juego',
    gravedad: 'grave',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'roja',
    orden: 20
  },
  {
    codigo: 'PATADA_FUERZA_EXCESIVA',
    nombre: 'Patada con fuerza excesiva',
    descripcion: 'Dar una patada con uso de fuerza excesiva estando el balón en juego',
    gravedad: 'grave',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'roja',
    orden: 21
  },
  {
    codigo: 'GOLPE_FUERZA_EXCESIVA',
    nombre: 'Golpe con fuerza excesiva',
    descripcion: 'Dar un golpe con uso de fuerza excesiva estando el balón en juego',
    gravedad: 'grave',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'roja',
    orden: 22
  },
  {
    codigo: 'ENTRADA_FUERA_JUEGO_EXCESIVA',
    nombre: 'Entrada fuera de juego con fuerza excesiva',
    descripcion: 'Realizar una entrada con fuerza excesiva NO estando el balón en juego',
    gravedad: 'grave',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'roja',
    orden: 23
  },
  {
    codigo: 'PATADA_FUERA_JUEGO_EXCESIVA',
    nombre: 'Patada fuera de juego con fuerza excesiva',
    descripcion: 'Dar una patada con fuerza excesiva NO estando el balón en juego',
    gravedad: 'grave',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'roja',
    orden: 24
  },
  {
    codigo: 'GOLPE_FUERA_JUEGO_EXCESIVO',
    nombre: 'Golpe fuera de juego con fuerza excesiva',
    descripcion: 'Dar un golpe con fuerza excesiva NO estando el balón en juego',
    gravedad: 'grave',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'roja',
    orden: 25
  },
  {
    codigo: 'JUEGO_BRUSCO_GRAVE',
    nombre: 'Juego brusco grave',
    descripcion: 'Falta de extrema dureza poniendo en peligro la integridad física del adversario',
    gravedad: 'grave',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'roja',
    orden: 26
  },
  {
    codigo: 'CONDUCTA_VIOLENTA',
    nombre: 'Conducta violenta',
    descripcion: 'Usar fuerza excesiva o brutalidad contra un rival',
    gravedad: 'grave',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'roja',
    orden: 27
  },
  {
    codigo: 'ESCUPIR',
    nombre: 'Escupir',
    descripcion: 'Escupir a un adversario o cualquier otra persona',
    gravedad: 'grave',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'roja',
    orden: 28
  },
  {
    codigo: 'MORDER',
    nombre: 'Morder',
    descripcion: 'Morder a un adversario o cualquier otra persona',
    gravedad: 'grave',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'roja',
    orden: 29
  },
  {
    codigo: 'MANO_EVITA_GOL',
    nombre: 'Mano que evita gol',
    descripcion: 'Evitar mediante mano voluntaria un gol o una ocasión manifiesta de gol',
    gravedad: 'grave',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'roja',
    orden: 30
  },
  {
    codigo: 'MANO_INVOLUNTARIA_EVITA_GOL',
    nombre: 'Mano involuntaria evita gol',
    descripcion: 'Evitar mediante mano involuntaria un gol o ocasión manifiesta fuera del área penal',
    gravedad: 'grave',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'roja',
    orden: 31
  },
  {
    codigo: 'DOGSO',
    nombre: 'DOGSO - Malograr ocasión de gol',
    descripcion: 'Evitar un gol o una ocasión manifiesta mediante infracción sancionable con tiro libre',
    gravedad: 'grave',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'roja',
    orden: 32
  },

  // Otras
  {
    codigo: 'OTRA_FALTA',
    nombre: 'Otra falta',
    descripcion: 'Otra falta no especificada en el catálogo',
    gravedad: 'leve',
    requiere_tarjeta: false,
    tarjeta_sugerida: 'ninguna',
    orden: 99
  }
];

// ============================================
// CATÁLOGO DE MOTIVOS DE TARJETA
// ============================================

const motivosTarjeta = [
  // Tarjetas Amarillas - Conducta
  {
    codigo: 'RETARDAR_REANUDACION',
    nombre: 'Retardar la reanudación',
    descripcion: 'Retardar la reanudación del juego',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'jugador',
    orden: 1
  },
  {
    codigo: 'DESAPROBAR_PALABRAS',
    nombre: 'Desaprobar con palabras o acciones',
    descripcion: 'Mostrar desaprobación con palabras o acciones',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'ambos',
    orden: 2
  },
  {
    codigo: 'ENTRAR_SALIR_SIN_PERMISO',
    nombre: 'Entrar/salir sin permiso',
    descripcion: 'Entrar, volver a entrar o abandonar el terreno sin permiso del árbitro',
    tipo_tarjeta: 'amarilla',
    categoria: 'tecnica',
    aplica_a: 'jugador',
    orden: 3
  },
  {
    codigo: 'NO_RESPETAR_DISTANCIA',
    nombre: 'No respetar distancia',
    descripcion: 'No respetar la distancia reglamentaria en balón a tierra, saque de esquina, tiro libre',
    tipo_tarjeta: 'amarilla',
    categoria: 'tecnica',
    aplica_a: 'jugador',
    orden: 4
  },
  {
    codigo: 'INFRINGIR_REITERADAMENTE',
    nombre: 'Infringir reiteradamente',
    descripcion: 'Infringir reiteradamente las Reglas de Juego',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'jugador',
    orden: 5
  },
  {
    codigo: 'CONDUCTA_ANTIDEPORTIVA',
    nombre: 'Conducta antideportiva',
    descripcion: 'Comportamiento antideportivo',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'ambos',
    orden: 6
  },
  {
    codigo: 'ENTRADA_TEMERARIA_TARJETA',
    nombre: 'Entrada temeraria',
    descripcion: 'Realizar una entrada temeraria',
    tipo_tarjeta: 'amarilla',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 7
  },
  {
    codigo: 'FALTA_TACTICA_TARJETA',
    nombre: 'Falta táctica',
    descripcion: 'Frustrar ataque prometedor por medio de falta o tocando el balón con la mano',
    tipo_tarjeta: 'amarilla',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 8
  },
  {
    codigo: 'SIMULACION_TARJETA',
    nombre: 'Simulación',
    descripcion: 'Intentar engañar al árbitro fingiendo lesión o infracción',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'jugador',
    orden: 9
  },
  {
    codigo: 'INTERCAMBIO_GUARDAMETA',
    nombre: 'Intercambio con guardameta',
    descripcion: 'Intercambiar puesto con guardameta sin permiso del árbitro',
    tipo_tarjeta: 'amarilla',
    categoria: 'tecnica',
    aplica_a: 'jugador',
    orden: 10
  },
  {
    codigo: 'LIBRE_DIRECTO_TEMERARIO',
    nombre: 'Libre directo temerario',
    descripcion: 'Cometer de manera temeraria infracción sancionable con libre directo',
    tipo_tarjeta: 'amarilla',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 11
  },
  {
    codigo: 'CAPITAN_INSULTOS_REITERADOS',
    nombre: 'Capitán por insultos reiterados',
    descripcion: 'Capitán amonestado por insultos reiterados de su equipo tras advertir dos veces',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'jugador',
    orden: 12
  },
  {
    codigo: 'MANO_ATAQUE_PROMETEDOR_TARJETA',
    nombre: 'Mano obstaculiza ataque',
    descripcion: 'Tocar balón con mano para obstaculizar ataque prometedor (excepto penal por mano involuntaria)',
    tipo_tarjeta: 'amarilla',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 13
  },
  {
    codigo: 'EVITAR_OCASION_GOL',
    nombre: 'Evitar ocasión de gol',
    descripcion: 'Evitar gol u ocasión manifiesta de gol del adversario',
    tipo_tarjeta: 'amarilla',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 14
  },
  {
    codigo: 'INTERFERIR_ATAQUE',
    nombre: 'Interferir ataque prometedor',
    descripcion: 'Infracción que interfiere o evita ataque prometedor (excepto penal por disputar balón)',
    tipo_tarjeta: 'amarilla',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 15
  },
  {
    codigo: 'OCASION_GOL_DISPUTA_BALON',
    nombre: 'Ocasión de gol disputando balón',
    descripcion: 'Evitar ocasión manifiesta mediante infracción disputando balón que resulta en penal',
    tipo_tarjeta: 'amarilla',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 16
  },
  {
    codigo: 'MANO_INTENTAR_GOL',
    nombre: 'Mano intentar marcar gol',
    descripcion: 'Tocar balón con mano al intentar marcar o evitar gol sin conseguirlo',
    tipo_tarjeta: 'amarilla',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 17
  },
  {
    codigo: 'MARCAS_NO_AUTORIZADAS',
    nombre: 'Marcas no autorizadas',
    descripcion: 'Efectuar marcas no autorizadas en el terreno de juego',
    tipo_tarjeta: 'amarilla',
    categoria: 'tecnica',
    aplica_a: 'jugador',
    orden: 18
  },
  {
    codigo: 'JUGAR_BALON_SALIENDO',
    nombre: 'Jugar balón al salir',
    descripcion: 'Jugar el balón cuando está saliendo tras recibir permiso para abandonar',
    tipo_tarjeta: 'amarilla',
    categoria: 'tecnica',
    aplica_a: 'jugador',
    orden: 19
  },
  {
    codigo: 'FALTA_RESPETO_FUTBOL',
    nombre: 'Falta de respeto al fútbol',
    descripcion: 'Mostrar falta de respeto al espíritu del fútbol',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'jugador',
    orden: 20
  },
  {
    codigo: 'BURLAR_PASE_GUARDAMETA',
    nombre: 'Burlar regla pase a guardameta',
    descripcion: 'Burlar regla deliberadamente para hacer llegar balón al guardameta con cabeza, pecho, rodilla',
    tipo_tarjeta: 'amarilla',
    categoria: 'tecnica',
    aplica_a: 'jugador',
    orden: 21
  },
  {
    codigo: 'DISTRAER_ADVERSARIO',
    nombre: 'Distraer a adversario',
    descripcion: 'Distraer con palabras o actuar de forma provocadora/exaltada',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'jugador',
    orden: 22
  },
  {
    codigo: 'CUBRIR_CABEZA_CARA',
    nombre: 'Cubrir cabeza o cara',
    descripcion: 'Cubrirse cabeza o cara con máscara o artículos similares',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'jugador',
    orden: 23
  },
  {
    codigo: 'QUITARSE_CAMISETA',
    nombre: 'Quitarse la camiseta',
    descripcion: 'Quitarse la camiseta o cubrirse la cabeza con ella',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'jugador',
    orden: 24
  },
  {
    codigo: 'AMAGAR_SAQUE_BANDA',
    nombre: 'Amagar saque de banda',
    descripcion: 'Amagar con sacar de banda pero ceder repentinamente a compañero',
    tipo_tarjeta: 'amarilla',
    categoria: 'tecnica',
    aplica_a: 'jugador',
    orden: 25
  },
  {
    codigo: 'DILATAR_SUSTITUCION',
    nombre: 'Dilatar sustitución',
    descripcion: 'Dilatar la salida del terreno en momento de ser sustituido',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'jugador',
    orden: 26
  },
  {
    codigo: 'RETARDAR_EXCESIVAMENTE',
    nombre: 'Retardar excesivamente',
    descripcion: 'Retrasar excesivamente la reanudación del juego',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'jugador',
    orden: 27
  },
  {
    codigo: 'LANZAR_BALON_LEJOS',
    nombre: 'Lanzar balón lejos',
    descripcion: 'Lanzar balón lejos, retenerlo, llevarlo o provocar enfrentamiento tocándolo tras detención',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'jugador',
    orden: 28
  },
  {
    codigo: 'LIBRE_LUGAR_ERRONEO',
    nombre: 'Tiro libre en lugar erróneo',
    descripcion: 'Ejecutar tiro libre desde lugar erróneo para forzar repetición',
    tipo_tarjeta: 'amarilla',
    categoria: 'tecnica',
    aplica_a: 'jugador',
    orden: 29
  },

  // Tarjetas Rojas
  {
    codigo: 'DOBLE_AMARILLA',
    nombre: 'Doble amonestación',
    descripcion: 'Recibir una segunda amonestación en el mismo partido',
    tipo_tarjeta: 'roja',
    categoria: 'otra',
    aplica_a: 'ambos',
    orden: 30
  },
  {
    codigo: 'MANO_VOLUNTARIA_EVITA_GOL',
    nombre: 'Mano voluntaria evita gol',
    descripcion: 'Evitar mediante mano voluntaria un gol u ocasión manifiesta (excepto guardameta en área)',
    tipo_tarjeta: 'roja',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 31
  },
  {
    codigo: 'MANO_INVOLUNTARIA_EVITA_GOL_ROJA',
    nombre: 'Mano involuntaria evita gol',
    descripcion: 'Evitar mediante mano involuntaria gol u ocasión manifiesta fuera de área penal',
    tipo_tarjeta: 'roja',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 32
  },
  {
    codigo: 'DOGSO_TARJETA',
    nombre: 'Malograr ocasión de gol',
    descripcion: 'Evitar gol u ocasión manifiesta mediante infracción sancionable con tiro libre',
    tipo_tarjeta: 'roja',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 33
  },
  {
    codigo: 'JUEGO_BRUSCO_GRAVE_TARJETA',
    nombre: 'Juego brusco grave',
    descripcion: 'Falta de extrema dureza',
    tipo_tarjeta: 'roja',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 34
  },
  {
    codigo: 'ESCUPIR_TARJETA',
    nombre: 'Escupir a alguien',
    descripcion: 'Escupir a un adversario o cualquier otra persona',
    tipo_tarjeta: 'roja',
    categoria: 'conducta',
    aplica_a: 'ambos',
    orden: 35
  },
  {
    codigo: 'MORDER_TARJETA',
    nombre: 'Morder a alguien',
    descripcion: 'Morder a un adversario o cualquier otra persona',
    tipo_tarjeta: 'roja',
    categoria: 'conducta',
    aplica_a: 'ambos',
    orden: 36
  },
  {
    codigo: 'CONDUCTA_VIOLENTA_TARJETA',
    nombre: 'Conducta violenta',
    descripcion: 'Conducta violenta hacia cualquier persona',
    tipo_tarjeta: 'roja',
    categoria: 'conducta',
    aplica_a: 'ambos',
    orden: 37
  },
  {
    codigo: 'LENGUAJE_OFENSIVO',
    nombre: 'Lenguaje ofensivo',
    descripcion: 'Emplear lenguaje o actuar de modo ofensivo, insultante o humillante',
    tipo_tarjeta: 'roja',
    categoria: 'conducta',
    aplica_a: 'ambos',
    orden: 38
  },
  {
    codigo: 'ENTRADA_FUERZA_EXCESIVA_TARJETA',
    nombre: 'Entrada con fuerza excesiva',
    descripcion: 'Realizar entrada con uso de fuerza excesiva estando el balón en juego',
    tipo_tarjeta: 'roja',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 39
  },
  {
    codigo: 'PATADA_FUERZA_EXCESIVA_TARJETA',
    nombre: 'Patada con fuerza excesiva',
    descripcion: 'Dar patada con uso de fuerza excesiva estando el balón en juego',
    tipo_tarjeta: 'roja',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 40
  },
  {
    codigo: 'GOLPE_FUERZA_EXCESIVA_TARJETA',
    nombre: 'Golpe con fuerza excesiva',
    descripcion: 'Dar golpe con uso de fuerza excesiva estando el balón en juego',
    tipo_tarjeta: 'roja',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 41
  },
  {
    codigo: 'ENTRADA_FUERA_JUEGO_EXCESIVA_TARJETA',
    nombre: 'Entrada fuera de juego excesiva',
    descripcion: 'Realizar entrada con fuerza excesiva NO estando el balón en juego',
    tipo_tarjeta: 'roja',
    categoria: 'conducta',
    aplica_a: 'jugador',
    orden: 42
  },
  {
    codigo: 'PATADA_FUERA_JUEGO_EXCESIVA_TARJETA',
    nombre: 'Patada fuera de juego excesiva',
    descripcion: 'Dar patada con fuerza excesiva NO estando el balón en juego',
    tipo_tarjeta: 'roja',
    categoria: 'conducta',
    aplica_a: 'jugador',
    orden: 43
  },
  {
    codigo: 'GOLPE_FUERA_JUEGO_EXCESIVO_TARJETA',
    nombre: 'Golpe fuera de juego excesivo',
    descripcion: 'Dar golpe con fuerza excesiva NO estando el balón en juego',
    tipo_tarjeta: 'roja',
    categoria: 'conducta',
    aplica_a: 'jugador',
    orden: 44
  },
  {
    codigo: 'ALIENTO_ALCOHOLICO',
    nombre: 'Aliento alcohólico',
    descripcion: 'Presentar aliento alcohólico',
    tipo_tarjeta: 'roja',
    categoria: 'conducta',
    aplica_a: 'jugador',
    orden: 45
  },

  // Tarjetas para Entrenadores
  {
    codigo: 'ABANDONAR_AREA_TECNICA',
    nombre: 'Abandonar área técnica',
    descripcion: 'Abandonar el área técnica de manera irresponsable',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'entrenador',
    orden: 50
  },
  {
    codigo: 'INTERFERIR_JUEGO',
    nombre: 'Interferir en el juego',
    descripcion: 'Interferir deliberadamente en el juego o con el árbitro',
    tipo_tarjeta: 'ambas',
    categoria: 'conducta',
    aplica_a: 'entrenador',
    orden: 51
  },
  {
    codigo: 'PROTESTAR_INSISTENTE',
    nombre: 'Protestar de manera insistente',
    descripcion: 'Protestar de manera insistente o con gestos provocadores',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'entrenador',
    orden: 52
  },

  // Otros
  {
    codigo: 'OTRO_MOTIVO',
    nombre: 'Otro motivo',
    descripcion: 'Otro motivo no especificado en el catálogo',
    tipo_tarjeta: 'ambas',
    categoria: 'otra',
    aplica_a: 'ambos',
    orden: 99
  }
];

// ============================================
// FUNCIÓN DE SEED
// ============================================

export async function seedCatalogosArbitraje() {
  try {
    console.log('🌱 Iniciando seed de catálogos de arbitraje...');

    // Seed Tipos de Falta
    console.log('📋 Insertando tipos de falta...');
    for (const falta of tiposFalta) {
      await CatalogoFalta.findOneAndUpdate(
        { codigo: falta.codigo },
        { ...falta, activo: true },
        { upsert: true, new: true }
      );
    }
    console.log(`✅ ${tiposFalta.length} tipos de falta insertados/actualizados`);

    // Seed Motivos de Tarjeta
    console.log('📋 Insertando motivos de tarjeta...');
    for (const tarjeta of motivosTarjeta) {
      await CatalogoTarjeta.findOneAndUpdate(
        { codigo: tarjeta.codigo },
        { ...tarjeta, activo: true },
        { upsert: true, new: true }
      );
    }
    console.log(`✅ ${motivosTarjeta.length} motivos de tarjeta insertados/actualizados`);

    // Resumen
    console.log('\n📊 RESUMEN:');
    console.log(`   🟡 Faltas leves: ${tiposFalta.filter(f => f.gravedad === 'leve').length}`);
    console.log(`   🟠 Faltas moderadas: ${tiposFalta.filter(f => f.gravedad === 'moderada').length}`);
    console.log(`   🔴 Faltas graves: ${tiposFalta.filter(f => f.gravedad === 'grave').length}`);
    console.log(`   🟡 Motivos amarilla: ${motivosTarjeta.filter(m => m.tipo_tarjeta === 'amarilla').length}`);
    console.log(`   🔴 Motivos roja: ${motivosTarjeta.filter(m => m.tipo_tarjeta === 'roja').length}`);
    console.log(`   🟣 Motivos ambas: ${motivosTarjeta.filter(m => m.tipo_tarjeta === 'ambas').length}`);

    console.log('\n🎉 Seed de catálogos completado exitosamente!');
    
    return {
      success: true,
      faltas: tiposFalta.length,
      tarjetas: motivosTarjeta.length
    };

  } catch (error) {
    console.error('❌ Error en seed de catálogos:', error);
    throw error;
  }
}

// ============================================
// EJECUCIÓN DIRECTA (opcional)
// ============================================

// Si se ejecuta directamente: npx ts-node scripts/seed-catalogos-arbitraje.ts
if (require.main === module) {
  const MONGO_URI =
    process.env.MONGODB_URI ||
    process.env.MONGO_URI ||
    'mongodb://localhost:27017/APABioprode';
  
  mongoose.connect(MONGO_URI)
    .then(() => {
      console.log('📦 Conectado a MongoDB');
      return seedCatalogosArbitraje();
    })
    .then(() => {
      console.log('✅ Proceso completado');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Error:', error);
      process.exit(1);
    });
}