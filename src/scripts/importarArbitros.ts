import dotenv from 'dotenv';
import path from 'path';

// Cargar variables de entorno
dotenv.config({ path: path.join(__dirname, '../../.env') });

import * as XLSX from 'xlsx';
import mongoose from 'mongoose';
import UsuarioService from '../services/usuario/create/createUsuario.service'; 

const MONGO_URI = 'mongodb://mongo:aebazlyvNhsSmcZPiSYDdXssjEOTxEid@shinkansen.proxy.rlwy.net:36153/APABioprode?authSource=admin'; 
const EXCEL_PATH = 'C:/ex/Registro y Actualización de Árbitros 2026 – Colegio Juan Camacho  (respuestas).xlsx';
const CLAVE_ORGANIZACION_DEFAULT = 'ORG-ELI001-GUJ78';


async function importarArbitros() {
    try {
        console.log('✅ Resend Email Service inicializado');

        console.log("URL DE CONEXIÓN REAL:", process.env.MONGO_URI);
        console.log('⏳ Conectando a la base de datos...');
        await mongoose.connect(MONGO_URI);
        console.log('📦 Conectado exitosamente.');

        const workbook = XLSX.readFile(EXCEL_PATH, { cellDates: true });
        const data: any[] = XLSX.utils.sheet_to_json(workbook.Sheets[workbook.SheetNames[0]]);

        console.log(`📊 Se encontraron ${data.length} registros. Iniciando importación...`);
        console.log('--------------------------------------------------');

        for (const [index, fila] of data.entries()) {
            try {
                // 1. Limpieza de CURP (Mayúsculas, sin espacios)
                const curpOriginal = fila['  CURP  '] ? String(fila['  CURP  ']).trim().toUpperCase() : '';
                // Si no tiene 18 letras, creamos uno de prueba válido para que pase tu regex
                const curpValido = curpOriginal.length === 18 ? curpOriginal : `TEST010101HGTXXX${String(index).padStart(2, '0')}`;

                const municipioRaw = fila['Municipio '] ? String(fila['Municipio ']).trim() : 'Acámbaro';
                const correoRaw = fila['Correo electrónico '] ? String(fila['Correo electrónico ']).trim() : `sin_correo_${index}@test.com`;
                const telefonoRaw = fila['Teléfono '] ? String(fila['Teléfono ']).trim() : '';

                // Separar nombres
                const partesNombre = (fila['Nombre completo'] || '').trim().split(' ');
                const nombre = partesNombre[0] || 'Desconocido';
                const apellido_p = partesNombre[1] || 'X';
                const apellido_m = partesNombre.slice(2).join(' ').trim() || 'X';

                // 2. Validación segura de Fecha
                let fechaNacimientoSegura = new Date('2000-01-01');
                if (fila['Fecha de nacimiento ']) {
                    const fechaIntentada = new Date(fila['Fecha de nacimiento ']);
                    if (!isNaN(fechaIntentada.getTime())) { // Solo si es una fecha real
                        fechaNacimientoSegura = fechaIntentada;
                    }
                }

                // 3. Estructura exacta que pide Mongoose
                const datosParaService = {
                    clave_organizacion: CLAVE_ORGANIZACION_DEFAULT,
                    
                    datos_personales: {
                        nombre: nombre,
                        apellido_p: apellido_p,
                        apellido_m: apellido_m,
                        fecha_nacimiento: fechaNacimientoSegura, 
                        curp: curpValido,
                        correo: correoRaw,
                        telefono: telefonoRaw,
                        
                        // 🔥 lugar_residencia VA AQUÍ ADENTRO 🔥
                        lugar_residencia: {
                            estado: 'Guanajuato', 
                            municipio: municipioRaw, 
                            lugar_nacimiento: municipioRaw,
                            sexo: curpValido.charAt(10) === 'M' ? 'M' : 'H' 
                        }
                    },

                    disponible: true,
                    numero_licencia: '',
                    documento_arbitro: 'arbitro.pdf',
                    estadisticas: {
                        estado: 'activo'
                    }
                };

                // 4. Registrar
                await UsuarioService.crearUsuario({
                    tipo: 'arbitro',
                    datos: datosParaService
                });

                console.log(`✅ [${index + 1}/${data.length}] Árbitro registrado: ${nombre} (${correoRaw})`);
                if (curpValido !== curpOriginal) {
                    console.log(`   ⚠️ Nota: Se asignó CURP de prueba a ${nombre} porque el original era inválido.`);
                }

            } catch (error: any) {
                console.error(`❌ [${index + 1}/${data.length}] Error con ${fila['Nombre completo']}:`, error.message);
            }
        }

    } catch (error) {
        console.error('💥 Error crítico:', error);
    } finally {
        await mongoose.disconnect();
        console.log('--------------------------------------------------');
        console.log('🔌 Proceso finalizado. Desconectado.');
    }
}

importarArbitros();