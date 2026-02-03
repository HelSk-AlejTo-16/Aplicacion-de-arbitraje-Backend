// services/usuario/UsuarioService.ts
import bcrypt from 'bcrypt';
import { generarContraseniaTemporal } from './generators/ContraseniaGenerador';
import { UsuarioFactory } from '../../../factories/user_factory/UsuarioFactory.factory';
import Usuario, { IUsuario } from '../../../models/BD/Usuario.model';
import { CrearUsuarioInput, TipoUsuario } from '../types/UsuarioTypes';
import UsuarioValidator from '../validators/UsuarioValidator';
import OrganizadorValidator from '../validators/OrganizadorValidator';
import ParticipanteValidator from '../validators/ParticipanteValidator';
import EntrenadorValidator from '../validators/EntrenadorValidator';
import ArbitroValidator from '../validators/ArbitroValidator';
import IdentificadorGenerator from './generators/IdentificadorGenerator';
import EmailService from '../../passwordRecovery/Email.service';
import ObservadorValidator from '../validators/ObservadorValidator';
import { CategoriaAutoService } from '../../categoria/get/findCategoriaAuto.service';

class UsuarioService {
    
    /**
     * Método principal para crear cualquier tipo de usuario
     */
    async crearUsuario(input: CrearUsuarioInput): Promise<IUsuario> {
        const { tipo, datos } = input;
    console.log('🔍 DEBUG SERVICIO - datos recibidos:', JSON.stringify(datos, null, 2));
    console.log('🔍 DEBUG SERVICIO - datos.datos_personales:', datos.datos_personales);
    console.log('🔍 DEBUG SERVICIO - datos.datos_personales.sexo:', datos.datos_personales?.sexo);

        // 1. Validaciones comunes
        await this.validarDatosComunes(datos);

        // Validación Extra: Solo si es participante validamos categoría aquí para asegurar integridad
        if (tipo === 'participante') {
            await this.validarParticipanteAdicional(datos);
        }

        // 2. Validaciones específicas
        console.log(`🔍 Validando datos específicos para: ${tipo}`);
        this.validarDatosEspecificos(tipo, datos);

        // 3. Generar identificador
        const identificador = await IdentificadorGenerator.generar(tipo, datos);

        // ---------------------------------------------------------
        // 🛠️ LÓGICA DE CLAVE DE ORGANIZACIÓN (UNIFICADA)
        // ---------------------------------------------------------
        let clave_organizacion: string;

        if (tipo === "organizador") {
            // El organizador es su propia jerarquía
            clave_organizacion = identificador;
        } else {
            // Participantes, Árbitros, Entrenadores y Observadores
            // deben traer la clave vinculada (inyectada por el controlador o enviada en el body)
            clave_organizacion = datos.clave_organizacion;
        }

        if (!clave_organizacion) {
            throw new Error(`El campo 'clave_organizacion' es requerido para registrar un ${tipo}.`);
        }

        // ---------------------------------------------------------
        // 🔐 GESTIÓN DE CONTRASEÑA
        // ---------------------------------------------------------
        let passwordFinal = datos.datos_personales.contraseña;
        let esTemporal = false;

        // Si NO viene contraseña, generamos una temporal
        if (!passwordFinal) {
            passwordFinal = generarContraseniaTemporal();
            esTemporal = true;
            if (!datos.datos_personales) datos.datos_personales = {};
            datos.datos_personales.contraseña = passwordFinal;
        }

        // 4. Preparar datos
        const datosPreparados = await this.prepararDatos(tipo, datos, clave_organizacion, identificador);
        
        console.log('🔍 ========== DATOS PREPARADOS COMPLETOS ==========');
        // console.log(JSON.stringify(datosPreparados, null, 2)); 
        console.log(`🆔 ID Generado: ${identificador}`);
        console.log(`🔑 Clave Org: ${clave_organizacion}`);
        console.log('🔍 ================================================');

        // 5. Crear y guardar usuario
        const usuarioGuardado = await this.guardarUsuario(tipo, datosPreparados);

        // 6. Enviar correo (Solo si se generó contraseña temporal)
        try {
            if (esTemporal) {
                await EmailService.enviarCorreoBienvenida(
                    datos.datos_personales.correo,
                    datos.datos_personales.nombre,
                    passwordFinal
                );
                console.log(`📧 Correo enviado a ${datos.datos_personales.correo} con clave temporal.`);
            }
        } catch (error) {
            console.error('❌ Error enviando correo de bienvenida:', error);
        }

        return usuarioGuardado;
    }

    /**
     * 🆕 Validaciones adicionales específicas para participantes
     * ⚠️ VALIDACIONES DE DOCUMENTOS COMENTADAS PARA PRODUCCIÓN INICIAL
     */
   private async validarParticipanteAdicional(datos: any): Promise<void> {
    
    // 🔥 NUEVA LÓGICA: Buscar categoría correcta PRIMERO
    console.log('🔍 Buscando categoría automática ANTES de validar...');
    
    const categoriaCorrecta = await CategoriaAutoService.encontrarCategoriaAuto(datos);
    
    if (categoriaCorrecta) {
        console.log('✅ Categoría automática encontrada:', categoriaCorrecta.nombre_categoria);
        datos.categoria = {
            id_categoria: categoriaCorrecta.id_categoria,
            nombre_categoria: categoriaCorrecta.nombre_categoria
        };
    } else if (!datos.categoria?.id_categoria) {
        throw new Error('No se pudo determinar la categoría para este participante');
    }
    
    // 🔥 NORMALIZAR SEXO TEMPORALMENTE PARA LA VALIDACIÓN
    const sexoOriginal = datos.datos_personales.sexo;
    let sexoNormalizado: string;
    
    if (sexoOriginal === 'H') {
        sexoNormalizado = 'masculino';
    } else if (sexoOriginal === 'M' || sexoOriginal === 'F') {
        sexoNormalizado = 'femenino';
    } else {
        sexoNormalizado = sexoOriginal; // por si acaso
    }
    
    // Crear copia temporal con sexo normalizado SOLO para validación
    const datosParaValidacion = {
        ...datos,
        datos_personales: {
            ...datos.datos_personales,
            sexo: sexoNormalizado  // ← Usar 'masculino'/'femenino' para validar
        }
    };
    
    // =====================================================================
    // ⚠️ VALIDACIÓN DE CATEGORÍA COMENTADA PARA PRODUCCIÓN INICIAL
    // =====================================================================
    // AHORA SÍ validar con la categoría correcta Y sexo normalizado
    // const validacionCategoria = await ParticipanteValidator.validarConCategoria(datosParaValidacion);

    // if (!validacionCategoria.valido) {
    //     throw new Error(validacionCategoria.errores?.join(' | '));
    // }

    // // Guardar la categoría completa para usarla después
    // if (validacionCategoria.data) {
    //     datos.categoria.nombre_categoria = validacionCategoria.data.nombre_categoria;
    //     datos.categoria.codigo_categoria = validacionCategoria.data.codigo_categoria;
    //     if(validacionCategoria.data.id_categoria) {
    //         datos.categoria.id_categoria = validacionCategoria.data.id_categoria;
    //     }
    // }
    // =====================================================================
    
    // IMPORTANTE: datos.datos_personales.sexo sigue siendo 'H' (el original)
}

    private async validarDatosComunes(datos: any): Promise<void> {
        const { datos_personales } = datos;
        
        // =====================================================================
        // ⚠️ VALIDACIÓN DE DATOS PERSONALES COMENTADA PARA PRODUCCIÓN INICIAL
        // =====================================================================
        // const validacionPersonales = UsuarioValidator.validarDatosPersonales(datos_personales);
        // if (!validacionPersonales.valido) {
        //     throw new Error(validacionPersonales.errores?.join(', '));
        // }
        // =====================================================================
        
        // ✅ VALIDACIÓN DE FORMATO CURP - ACTIVA
        if (datos_personales.curp && !UsuarioValidator.validarFormatoCURP(datos_personales.curp)) {
            throw new Error('El formato del CURP no es válido');
        }
        
        await this.verificarExistencia(datos_personales.correo, datos_personales.curp);
    }

    private validarDatosEspecificos(tipo: TipoUsuario, datos: any): void {
        // =====================================================================
        // ⚠️ VALIDACIONES ESPECÍFICAS COMENTADAS PARA PRODUCCIÓN INICIAL
        // =====================================================================
        // let validacion: any;
        // switch (tipo) {
        //     case 'organizador': validacion = OrganizadorValidator.validarDatosOrganizador(datos); break;
        //     case 'participante': validacion = ParticipanteValidator.validarDatosParticipante(datos); break;
        //     case 'entrenador': validacion = EntrenadorValidator.validarDatosEntrenador(datos); break;
        //     case 'arbitro': validacion = ArbitroValidator.validarDatosArbitro(datos); break;
        //     case 'observador': validacion = ObservadorValidator.validarDatosObservador(datos); break;
        //     default: throw new Error(`Tipo de usuario no válido: ${tipo}`);
        // }
        // if (!validacion.valido) {
        //     throw new Error(validacion.errores?.join(', '));
        // }
        // =====================================================================
        
        // Solo validamos que el tipo sea válido
        const tiposValidos = ['organizador', 'participante', 'entrenador', 'arbitro', 'observador'];
        if (!tiposValidos.includes(tipo)) {
            throw new Error(`Tipo de usuario no válido: ${tipo}`);
        }
        
        console.log(`⚠️ Validaciones de documentos deshabilitadas para: ${tipo}`);
    }

    private async prepararDatos(tipo: TipoUsuario, datos: any, clave_organizacion: string, identificador: string): Promise<any> {
        // Encriptar contraseña (siempre existe en este punto)
        const contraseñaEncriptada = await this.encriptarContraseña(datos.datos_personales.contraseña);
        
        // Obtener datos específicos (Ahora optimizado con switch)
        const datosEspecificos = await this.obtenerDatosEspecificos(tipo, datos);
         console.log('🔍 PREPARAR DATOS - datosEspecificos devuelto:', JSON.stringify(datosEspecificos, null, 2));
        return {
            clave_organizacion: clave_organizacion,
            id_usuario: identificador,
            datos_personales: {
                ...datos.datos_personales,
                contraseña: contraseñaEncriptada,
                fecha_nacimiento: new Date(datos.datos_personales.fecha_nacimiento),
                ...(datos.datos_personales.lugar_residencia && {
                    lugar_residencia: datos.datos_personales.lugar_residencia
                }),
                 ...(datos.datos_personales.lugar_nacimiento && {
                lugar_nacimiento: datos.datos_personales.lugar_nacimiento
            }),
            },
            configuracion_seguridad: {
                debe_cambiar_contraseña: true,
                ultima_actualizacion_pass: new Date()
            },
            ...datosEspecificos,
            estado: 'activo'
        };
    }

    /**
     * 🔥 CORRECCIÓN MAYOR: Usar SWITCH en lugar de Objeto Literal
     * Esto evita que se ejecuten promesas (await) de otros roles innecesariamente.
     */
    private async obtenerDatosEspecificos(tipo: TipoUsuario, datos: any): Promise<any> {
        console.log('🔍 obtenerDatosEspecificos - TIPO:', tipo);

        switch (tipo) {
            case 'organizador':
                return {
                    datos_especificos: {
                    datos_organizacion: datos.datos_organizacion
                }
                   
                };

            case 'participante':
                // Solo aquí buscamos categoría si no viene ya inyectada
                const categoria = datos.categoria || await CategoriaAutoService.encontrarCategoriaAuto(datos);
                return {
                    documentos: datos.documentos,
                    //datos_tutor: datos.datos_tutor,
                    categoria: categoria,
                    estadisticas_generales: {
                        total_partidos_jugados: 0, total_goles: 0, total_asistencias: 0, total_faltas: 0,
                        total_tarjetas_amarillas: 0, total_tarjetas_rojas: 0, minutos_jugados: 0
                    },
                    estadisticas_por_equipo: [],
                    historial_numeros: [],
                   
                };

            case 'entrenador':
                return {
                    certificaciones: datos.certificaciones,
                    equipos_asignados: datos.equipos_asignados || []
                };

            case 'arbitro':
                return {
                    numero_licencia: datos.numero_licencia,
                    estadisticas: datos.estadisticas || this.getEstadisticasArbitroDefault(),
                    documento_arbitro: datos.documento_arbitro || datos.datos_especificos?.documento_arbitro,
                    disponible: datos.disponible !== undefined ? datos.disponible : true
                };

            case 'observador':
                // El observador es simple, no requiere datos extra complejos por ahora
                return {};

            default:
                return {};
        }
    }

    private async guardarUsuario(tipo: TipoUsuario, datosPreparados: any): Promise<IUsuario> {
        const usuarioData = UsuarioFactory.crearUsuario(tipo, datosPreparados);
        const nuevoUsuario = new Usuario(usuarioData);
        return await nuevoUsuario.save();
    }

    private getEstadisticasArbitroDefault() {
        return {
            partidos_arbitrados: 0,
            valoracion_promedio: 0,
            años_experiencia: 0
        };
    }

    async encriptarContraseña(contraseña: string): Promise<string> {
        const saltRounds = 12;
        return await bcrypt.hash(contraseña, saltRounds);
    }

    async verificarExistencia(correo?: string, curp?: string): Promise<void> {
        if (!correo && !curp) return;
        const condiciones: any[] = [];
        if (correo) condiciones.push({ 'datos_personales.correo': correo });
        if (curp) condiciones.push({ 'datos_personales.curp': curp });
        
        const usuarioExistente = await Usuario.findOne({ $or: condiciones });

        if (usuarioExistente) {
            if (usuarioExistente.datos_personales.correo === correo) throw new Error('Ya existe un usuario con ese correo');
            if (usuarioExistente.datos_personales.curp === curp) throw new Error('Ya existe un usuario con ese CURP');
        }
    }

    obtenerUsuarioSinContraseña(usuario: IUsuario) {
        const user = usuario.toObject();
        if(user.datos_personales) delete user.datos_personales.contraseña;
        return user;
    }
}

export default new UsuarioService();