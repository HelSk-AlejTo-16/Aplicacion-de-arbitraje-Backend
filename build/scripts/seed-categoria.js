"use strict";
// =====================================================
// scripts/seed-categorias.ts
// SEED para crear las categorías fijas del sistema
// Se ejecuta UNA SOLA VEZ al iniciar el proyecto
// =====================================================
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const Categoria_1 = __importDefault(require("../src/models/BD/Categoria"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const CATEGORIAS_FIFA = [
    {
        codigo_categoria: 'SUB-7',
        nombre_categoria: 'Sub-7',
        configuracion_edad: {
            edad_minima: 5,
            edad_maxima: 7,
            descripcion_edad: '5-7 años'
        },
        configuracion_juego: {
            duracion_partido: '2 x 15 minutos',
            tamaño_cancha: '40x25 metros',
            tamaño_balon: 3,
            tipo_partido: 7
        },
        descripcion: 'Categoría infantil iniciación',
        genero: 'mixto',
        activa: true,
        orden: 1
    },
    {
        codigo_categoria: 'SUB-9',
        nombre_categoria: 'Sub-9',
        configuracion_edad: {
            edad_minima: 7,
            edad_maxima: 9,
            descripcion_edad: '7-9 años'
        },
        configuracion_juego: {
            duracion_partido: '2 x 20 minutos',
            tamaño_cancha: '50x30 metros',
            tamaño_balon: 3,
            tipo_partido: 7
        },
        descripcion: 'Categoría infantil formativa',
        genero: 'mixto',
        activa: true,
        orden: 2
    },
    {
        codigo_categoria: 'SUB-11',
        nombre_categoria: 'Sub-11',
        configuracion_edad: {
            edad_minima: 9,
            edad_maxima: 11,
            descripcion_edad: '9-11 años'
        },
        configuracion_juego: {
            duracion_partido: '2 x 25 minutos',
            tamaño_cancha: '60x40 metros',
            tamaño_balon: 4,
            tipo_partido: 7
        },
        descripcion: 'Categoría infantil avanzada',
        genero: 'mixto',
        activa: true,
        orden: 3
    },
    {
        codigo_categoria: 'SUB-13',
        nombre_categoria: 'Sub-13 masculino',
        configuracion_edad: {
            edad_minima: 11,
            edad_maxima: 13,
            descripcion_edad: '11-13 años'
        },
        configuracion_juego: {
            duracion_partido: '2 x 30 minutos',
            tamaño_cancha: 'Campo reglamentario',
            tamaño_balon: 4,
            tipo_partido: 11
        },
        descripcion: 'Categoría juvenil menor',
        genero: 'masculino',
        activa: true,
        orden: 4
    },
    {
        codigo_categoria: 'SUB-13',
        nombre_categoria: 'Sub-13 femenino',
        configuracion_edad: {
            edad_minima: 11,
            edad_maxima: 13,
            descripcion_edad: '11-13 años'
        },
        configuracion_juego: {
            duracion_partido: '2 x 30 minutos',
            tamaño_cancha: 'Campo reglamentario',
            tamaño_balon: 4,
            tipo_partido: 11
        },
        descripcion: 'Categoría juvenil menor',
        genero: 'femenino',
        activa: true,
        orden: 4
    },
    {
        codigo_categoria: 'SUB-15',
        nombre_categoria: 'Sub-15 masculino',
        configuracion_edad: {
            edad_minima: 13,
            edad_maxima: 15,
            descripcion_edad: '13-15 años'
        },
        configuracion_juego: {
            duracion_partido: '2 x 35 minutos',
            tamaño_cancha: 'Campo reglamentario',
            tamaño_balon: 5,
            tipo_partido: 11
        },
        descripcion: 'Categoría juvenil intermedia',
        genero: 'masculino',
        activa: true,
        orden: 5
    },
    {
        codigo_categoria: 'SUB-15',
        nombre_categoria: 'Sub-15 femenino',
        configuracion_edad: {
            edad_minima: 13,
            edad_maxima: 15,
            descripcion_edad: '13-15 años'
        },
        configuracion_juego: {
            duracion_partido: '2 x 35 minutos',
            tamaño_cancha: 'Campo reglamentario',
            tamaño_balon: 5,
            tipo_partido: 11
        },
        descripcion: 'Categoría juvenil intermedia',
        genero: 'femenino',
        activa: true,
        orden: 5
    },
    {
        codigo_categoria: 'SUB-17',
        nombre_categoria: 'Sub-17 masculino',
        configuracion_edad: {
            edad_minima: 15,
            edad_maxima: 17,
            descripcion_edad: '15-17 años'
        },
        configuracion_juego: {
            duracion_partido: '2 x 40 minutos',
            tamaño_cancha: 'Campo reglamentario',
            tamaño_balon: 5,
            tipo_partido: 11
        },
        descripcion: 'Categoría juvenil mayor',
        genero: 'masculino',
        activa: true,
        orden: 6
    },
    {
        codigo_categoria: 'SUB-17',
        nombre_categoria: 'Sub-17 femenino',
        configuracion_edad: {
            edad_minima: 15,
            edad_maxima: 17,
            descripcion_edad: '15-17 años'
        },
        configuracion_juego: {
            duracion_partido: '2 x 40 minutos',
            tamaño_cancha: 'Campo reglamentario',
            tamaño_balon: 5,
            tipo_partido: 11
        },
        descripcion: 'Categoría juvenil mayor',
        genero: 'femenino',
        activa: true,
        orden: 6
    },
    {
        codigo_categoria: 'LIBRE',
        nombre_categoria: 'Libre',
        configuracion_edad: {
            edad_minima: 18,
            edad_maxima: 99,
            descripcion_edad: '18+ años'
        },
        configuracion_juego: {
            duracion_partido: '2 x 45 minutos',
            tamaño_cancha: 'Campo reglamentario',
            tamaño_balon: 5,
            tipo_partido: 11
        },
        descripcion: 'Categoría libre adultos',
        genero: 'masculino',
        activa: true,
        orden: 7
    },
    {
        codigo_categoria: 'VETERANOS',
        nombre_categoria: 'Veteranos',
        configuracion_edad: {
            edad_minima: 35,
            edad_maxima: 99,
            descripcion_edad: '35+ años'
        },
        configuracion_juego: {
            duracion_partido: '2 x 40 minutos',
            tamaño_cancha: 'Campo reglamentario',
            tamaño_balon: 5,
            tipo_partido: 11
        },
        descripcion: 'Categoría veteranos',
        genero: 'masculino',
        activa: true,
        orden: 8
    }
];
async function seedCategorias() {
    try {
        // Conectar a la BD
        await mongoose_1.default.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/APABioprode');
        console.log('✓ Conectado a MongoDB');
        // Verificar si ya existen categorías
        const count = await Categoria_1.default.countDocuments();
        if (count > 0) {
            console.log(`⚠️  Ya existen ${count} categorías en la base de datos`);
            console.log('¿Quieres reemplazarlas? Elimina manualmente primero.');
            process.exit(0);
        }
        // Insertar categorías
        const resultado = await Categoria_1.default.insertMany(CATEGORIAS_FIFA);
        console.log(`✓ ${resultado.length} categorías FIFA creadas exitosamente:`);
        resultado.forEach(cat => {
            console.log(`  - ${cat.codigo_categoria}: ${cat.nombre_categoria} (${cat.configuracion_edad.descripcion_edad})`);
        });
        process.exit(0);
    }
    catch (error) {
        console.error('❌ Error al crear categorías:', error);
        process.exit(1);
    }
}
// Ejecutar seed
seedCategorias();
// npm run seed:categorias
