// scripts/seed-catalogos-arbitraje.ts
import mongoose from 'mongoose';
import CatalogoFalta from '../models/BD/catalogos/CatalogoFalta';
import CatalogoTarjeta from '../models/BD/catalogos/CatalogoTarjeta';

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

  // Faltas Moderadas
  {
    codigo: 'ENTRADA_FUERTE',
    nombre: 'Entrada fuerte',
    descripcion: 'Entrada con fuerza excesiva poniendo en riesgo la integridad del rival',
    gravedad: 'moderada',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'amarilla',
    orden: 10
  },
  {
    codigo: 'FALTA_TACTICA',
    nombre: 'Falta táctica',
    descripcion: 'Falta cometida para detener un ataque prometedor',
    gravedad: 'moderada',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'amarilla',
    orden: 11
  },
  {
    codigo: 'MANO_INTENCIONAL',
    nombre: 'Mano intencional',
    descripcion: 'Tocar el balón deliberadamente con la mano o brazo',
    gravedad: 'moderada',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'amarilla',
    orden: 12
  },
  {
    codigo: 'JUEGO_BRUSCO',
    nombre: 'Juego brusco',
    descripcion: 'Jugar de manera brusca o peligrosa',
    gravedad: 'moderada',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'amarilla',
    orden: 13
  },
  {
    codigo: 'SIMULACION',
    nombre: 'Simulación',
    descripcion: 'Simular una falta o lesión para engañar al árbitro',
    gravedad: 'moderada',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'amarilla',
    orden: 14
  },

  // Faltas Graves
  {
    codigo: 'JUEGO_BRUSCO_GRAVE',
    nombre: 'Juego brusco grave',
    descripcion: 'Entrada o disputa del balón poniendo en peligro la integridad física del adversario',
    gravedad: 'grave',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'roja',
    orden: 20
  },
  {
    codigo: 'CONDUCTA_VIOLENTA',
    nombre: 'Conducta violenta',
    descripcion: 'Usar fuerza excesiva o brutalidad contra un rival sin disputa del balón',
    gravedad: 'grave',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'roja',
    orden: 21
  },
  {
    codigo: 'ESCUPIR',
    nombre: 'Escupir',
    descripcion: 'Escupir a un adversario o cualquier otra persona',
    gravedad: 'grave',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'roja',
    orden: 22
  },
  {
    codigo: 'MANO_GOL',
    nombre: 'Mano que evita gol',
    descripcion: 'Tocar el balón con la mano para evitar un gol (excepto portero)',
    gravedad: 'grave',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'roja',
    orden: 23
  },
  {
    codigo: 'DOGSO',
    nombre: 'DOGSO - Malograr ocasión de gol',
    descripcion: 'Negar una oportunidad manifiesta de gol mediante una falta',
    gravedad: 'grave',
    requiere_tarjeta: true,
    tarjeta_sugerida: 'roja',
    orden: 24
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
    codigo: 'CONDUCTA_ANTIDEPORTIVA',
    nombre: 'Conducta antideportiva',
    descripcion: 'Comportamiento antideportivo',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'ambos',
    orden: 1
  },
  {
    codigo: 'DESAPROBAR_PALABRAS',
    nombre: 'Desaprobar con palabras o acciones',
    descripcion: 'Mostrar desaprobación con palabras o acciones hacia las decisiones arbitrales',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'ambos',
    orden: 2
  },
  {
    codigo: 'RETARDAR_REANUDACION',
    nombre: 'Retardar la reanudación',
    descripcion: 'Retardar la reanudación del juego',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'jugador',
    orden: 3
  },
  {
    codigo: 'NO_RESPETAR_DISTANCIA',
    nombre: 'No respetar distancia',
    descripcion: 'No respetar la distancia reglamentaria en tiros libres, corners, etc.',
    tipo_tarjeta: 'amarilla',
    categoria: 'tecnica',
    aplica_a: 'jugador',
    orden: 4
  },
  {
    codigo: 'ENTRAR_SALIR_SIN_PERMISO',
    nombre: 'Entrar/salir sin permiso',
    descripcion: 'Entrar o salir del terreno de juego sin permiso del árbitro',
    tipo_tarjeta: 'amarilla',
    categoria: 'tecnica',
    aplica_a: 'jugador',
    orden: 5
  },
  {
    codigo: 'QUITARSE_CAMISETA',
    nombre: 'Quitarse la camiseta',
    descripcion: 'Quitarse la camiseta al celebrar un gol',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'jugador',
    orden: 6
  },
  {
    codigo: 'CELEBRACION_EXCESIVA',
    nombre: 'Celebración excesiva',
    descripcion: 'Celebración excesiva o provocadora',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'jugador',
    orden: 7
  },

  // Tarjetas Amarillas - Juego
  {
    codigo: 'FALTA_IMPRUDENTE',
    nombre: 'Falta imprudente',
    descripcion: 'Cometer una falta de manera imprudente',
    tipo_tarjeta: 'amarilla',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 10
  },
  {
    codigo: 'FALTA_TACTICA_TARJETA',
    nombre: 'Falta táctica',
    descripcion: 'Cometer una falta táctica para interferir o detener un ataque prometedor',
    tipo_tarjeta: 'amarilla',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 11
  },
  {
    codigo: 'MANO_DELIBERADA',
    nombre: 'Mano deliberada',
    descripcion: 'Tocar el balón deliberadamente con la mano',
    tipo_tarjeta: 'amarilla',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 12
  },
  {
    codigo: 'SIMULACION_TARJETA',
    nombre: 'Simulación',
    descripcion: 'Simular para engañar al árbitro',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'jugador',
    orden: 13
  },

  // Tarjetas Rojas
  {
    codigo: 'DOBLE_AMARILLA',
    nombre: 'Doble amonestación',
    descripcion: 'Recibir una segunda amonestación en el mismo partido',
    tipo_tarjeta: 'roja',
    categoria: 'otra',
    aplica_a: 'ambos',
    orden: 20
  },
  {
    codigo: 'JUEGO_BRUSCO_GRAVE_TARJETA',
    nombre: 'Juego brusco grave',
    descripcion: 'Cometer una falta con uso excesivo de fuerza o brutalidad',
    tipo_tarjeta: 'roja',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 21
  },
  {
    codigo: 'CONDUCTA_VIOLENTA_TARJETA',
    nombre: 'Conducta violenta',
    descripcion: 'Conducta violenta hacia cualquier persona',
    tipo_tarjeta: 'roja',
    categoria: 'conducta',
    aplica_a: 'ambos',
    orden: 22
  },
  {
    codigo: 'ESCUPIR_TARJETA',
    nombre: 'Escupir a alguien',
    descripcion: 'Escupir a un adversario o cualquier otra persona',
    tipo_tarjeta: 'roja',
    categoria: 'conducta',
    aplica_a: 'ambos',
    orden: 23
  },
  {
    codigo: 'DOGSO_TARJETA',
    nombre: 'Malograr ocasión de gol',
    descripcion: 'Malograr una oportunidad manifiesta de gol',
    tipo_tarjeta: 'roja',
    categoria: 'juego',
    aplica_a: 'jugador',
    orden: 24
  },
  {
    codigo: 'LENGUAJE_OFENSIVO',
    nombre: 'Lenguaje ofensivo',
    descripcion: 'Emplear lenguaje o gestos ofensivos, insultantes o abusivos',
    tipo_tarjeta: 'roja',
    categoria: 'conducta',
    aplica_a: 'ambos',
    orden: 25
  },
  {
    codigo: 'AGRESION',
    nombre: 'Agresión',
    descripcion: 'Agredir físicamente a alguien (golpe, patada, mordisco, etc.)',
    tipo_tarjeta: 'roja',
    categoria: 'conducta',
    aplica_a: 'ambos',
    orden: 26
  },

  // Tarjetas para Entrenadores
  {
    codigo: 'ABANDONAR_AREA_TECNICA',
    nombre: 'Abandonar área técnica',
    descripcion: 'Abandonar el área técnica de manera irresponsable',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'entrenador',
    orden: 30
  },
  {
    codigo: 'INTERFERIR_JUEGO',
    nombre: 'Interferir en el juego',
    descripcion: 'Interferir deliberadamente en el juego o con el árbitro',
    tipo_tarjeta: 'ambas',
    categoria: 'conducta',
    aplica_a: 'entrenador',
    orden: 31
  },
  {
    codigo: 'PROTESTAR_INSISTENTE',
    nombre: 'Protestar de manera insistente',
    descripcion: 'Protestar de manera insistente o gestos provocadores',
    tipo_tarjeta: 'amarilla',
    categoria: 'conducta',
    aplica_a: 'entrenador',
    orden: 32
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

    console.log('🎉 Seed de catálogos completado exitosamente!');
    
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

// Si se ejecuta directamente: npx ts-node src/scripts/seed-catalogos-arbitraje.ts
if (require.main === module) {
  const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/APABioprode';
  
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