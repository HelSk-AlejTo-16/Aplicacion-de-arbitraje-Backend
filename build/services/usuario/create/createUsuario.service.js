"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const ContraseniaGenerador_1 = require("./generators/ContraseniaGenerador");
// services/usuario/UsuarioService.ts
const bcrypt_1 = __importDefault(require("bcrypt"));
const UsuarioFactory_factory_1 = require("../../../factories/user_factory/UsuarioFactory.factory");
const Usuario_model_1 = __importDefault(require("../../../models/BD/Usuario.model"));
const UsuarioValidator_1 = __importDefault(require("../validators/UsuarioValidator"));
const OrganizadorValidator_1 = __importDefault(require("../validators/OrganizadorValidator"));
const ParticipanteValidator_1 = __importDefault(require("../validators/ParticipanteValidator"));
const EntrenadorValidator_1 = __importDefault(require("../validators/EntrenadorValidator"));
const ArbitroValidator_1 = __importDefault(require("../validators/ArbitroValidator"));
const IdentificadorGenerator_1 = __importDefault(require("./generators/IdentificadorGenerator"));
const Email_service_1 = __importDefault(require("../../passwordRecovery/Email.service"));
const ObservadorValidator_1 = __importDefault(require("../validators/ObservadorValidator"));
const findCategoriaAuto_service_1 = require("../../categoria/get/findCategoriaAuto.service");
class UsuarioService {
    /**
     * Método principal para crear cualquier tipo de usuario
     */
    async crearUsuario(input) {
        const { tipo, datos } = input;
        // 1. Validaciones comunes
        await this.validarDatosComunes(datos);
        // 2. Validaciones específicas
        console.log(datos);
        this.validarDatosEspecificos(tipo, datos);
        // 3. Generar identificador
        var identificador = await IdentificadorGenerator_1.default.generar(tipo, datos);
        var clave_organizacion;
        if (tipo == "organizador") {
            clave_organizacion = identificador;
        }
        else {
            clave_organizacion = datos.clave_organizacion;
        }
        //Generación de contraseña temporal
        //Generación de la contraseña temporal en texto plano para mandarla por correo
        const passwordTemporal = (0, ContraseniaGenerador_1.generarContraseniaTemporal)();
        // Asignamos la contraseña plana a los datos para que prepararDatos la encripte
        if (!datos.datos_personales)
            datos.datos_personales = {};
        datos.datos_personales.contraseña = passwordTemporal;
        // ------------------------------------------------
        // 4. Preparar datos
        const datosPreparados = await this.prepararDatos(tipo, datos, clave_organizacion, identificador);
        // 🔍 AGREGA ESTOS LOGS AQUÍ
        console.log('🔍 ========== DATOS PREPARADOS COMPLETOS ==========');
        console.log(JSON.stringify(datosPreparados, null, 2));
        console.log('🔍 ================================================');
        // 5. Crear y guardar usuario
        const usuarioGuardado = await this.guardarUsuario(tipo, datosPreparados);
        try {
            await Email_service_1.default.enviarCorreoBienvenida(datos.datos_personales.correo, datos.datos_personales.nombre, passwordTemporal);
            console.log(`📧 (Simulacro) Correo enviado a ${datos.datos_personales.correo} con la clave.`);
        }
        catch (error) {
            console.error('❌ Error enviando correo de bienvenida:', error);
        }
        return usuarioGuardado;
    }
    /**
     * 🆕 Validaciones adicionales específicas para participantes
     */
    async validarParticipanteAdicional(datos) {
        // Validación completa con categoría (edad + género + categoría activa)
        const validacionCategoria = await ParticipanteValidator_1.default.validarConCategoria(datos);
        if (!validacionCategoria.valido) {
            throw new Error(validacionCategoria.errores?.join(' | '));
        }
        // Guardar la categoría completa para usarla después
        if (validacionCategoria.data) {
            datos.categoria.nombre_categoria = validacionCategoria.data.nombre_categoria;
            datos.categoria.codigo_categoria = validacionCategoria.data.codigo_categoria;
        }
    }
    /**
     * Validaciones comunes a todos los usuarios
     */
    async validarDatosComunes(datos) {
        const { datos_personales } = datos;
        // Validar datos personales
        const validacionPersonales = UsuarioValidator_1.default.validarDatosPersonales(datos_personales);
        if (!validacionPersonales.valido) {
            throw new Error(validacionPersonales.errores?.join(', '));
        }
        // Verificar existencia
        await this.verificarExistencia(datos_personales.correo, datos_personales.curp);
    }
    /**
     * Validaciones específicas por tipo
     */
    validarDatosEspecificos(tipo, datos) {
        let validacion;
        switch (tipo) {
            case 'organizador':
                validacion = OrganizadorValidator_1.default.validarDatosOrganizador(datos);
                break;
            case 'participante':
                validacion = ParticipanteValidator_1.default.validarDatosParticipante(datos);
                break;
            case 'entrenador':
                validacion = EntrenadorValidator_1.default.validarDatosEntrenador(datos);
                break;
            case 'arbitro':
                validacion = ArbitroValidator_1.default.validarDatosArbitro(datos);
                break;
            case 'observador':
                validacion = ObservadorValidator_1.default.validarDatosObservador(datos);
                break;
            default:
                throw new Error(`Tipo de usuario no válido: ${tipo}`);
        }
        if (!validacion.valido) {
            throw new Error(validacion.errores?.join(', '));
        }
    }
    /**
     * Preparar datos para el factory
     */
    async prepararDatos(tipo, datos, clave_organizacion, identificador) {
        const contraseñaEncriptada = datos.datos_personales.contraseña
            ? await this.encriptarContraseña(datos.datos_personales.contraseña)
            : undefined;
        const datosEspecificos = await this.obtenerDatosEspecificos(tipo, datos);
        return {
            clave_organizacion: clave_organizacion,
            id_usuario: identificador,
            datos_personales: {
                ...datos.datos_personales,
                contraseña: contraseñaEncriptada,
                fecha_nacimiento: new Date(datos.datos_personales.fecha_nacimiento),
                ...(datos.datos_personales.lugar_residencia && {
                    lugar_residencia: datos.datos_personales.lugar_residencia
                })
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
     * Obtener datos específicos según el tipo
     */
    async obtenerDatosEspecificos(tipo, datos) {
        console.log('🔍 obtenerDatosEspecificos - TIPO:', tipo);
        console.log('🔍 obtenerDatosEspecificos - datos.documentos:', datos.documentos);
        console.log('🔍 obtenerDatosEspecificos - datos.datos_tutor:', datos.datos_tutor);
        console.log('🔍 obtenerDatosEspecificos - datos.categoria:', datos.categoria);
        const mapeos = {
            organizador: {
                datos_organizacion: datos.datos_organizacion,
                configuracion: datos.configuracion,
                ine: datos.datos_personales.ine
            },
            participante: {
                documentos: datos.documentos,
                datos_tutor: datos.datos_tutor,
                categoria: await findCategoriaAuto_service_1.CategoriaAutoService.encontrarCategoriaAuto(datos),
                estadisticas_generales: {
                    total_partidos_jugados: 0,
                    total_goles: 0,
                    total_asistencias: 0,
                    total_faltas: 0,
                    total_tarjetas_amarillas: 0,
                    total_tarjetas_rojas: 0,
                    minutos_jugados: 0
                },
                estadisticas_por_equipo: [],
                historial_numeros: [],
                estado: 'activo'
            },
            entrenador: {
                certificaciones: datos.certificaciones,
                equipos_asignados: datos.equipos_asignados || []
            },
            arbitro: {
                numero_licencia: datos.numero_licencia,
                estadisticas: datos.estadisticas || this.getEstadisticasArbitroDefault(),
                documento_arbitro: datos.documento_arbitro || datos.datos_especificos?.documento_arbitro,
                disponible: datos.disponible !== undefined ? datos.disponible : true
            },
            observador: {}
        };
        const resultado = mapeos[tipo];
        console.log('🔍 obtenerDatosEspecificos - RETORNANDO:', JSON.stringify(resultado, null, 2));
        return mapeos[tipo];
    }
    /**
     * Guardar usuario en la base de datos
     */
    async guardarUsuario(tipo, datosPreparados) {
        const usuarioData = UsuarioFactory_factory_1.UsuarioFactory.crearUsuario(tipo, datosPreparados);
        const nuevoUsuario = new Usuario_model_1.default(usuarioData);
        return await nuevoUsuario.save();
    }
    /**
     * Métodos auxiliares
     */
    getEstadisticasArbitroDefault() {
        return {
            partidos_arbitrados: 0,
            valoracion_promedio: 0,
            años_experiencia: 0
        };
    }
    async encriptarContraseña(contraseña) {
        const saltRounds = 12;
        return await bcrypt_1.default.hash(contraseña, saltRounds);
    }
    async verificarExistencia(correo, curp) {
        if (!correo && !curp)
            return;
        const condiciones = [];
        if (correo)
            condiciones.push({ 'datos_personales.correo': correo });
        if (curp)
            condiciones.push({ 'datos_personales.curp': curp });
        const usuarioExistente = await Usuario_model_1.default.findOne({
            $or: condiciones
        });
        if (usuarioExistente) {
            if (usuarioExistente.datos_personales.correo === correo) {
                throw new Error('Ya existe un usuario con ese correo');
            }
            if (usuarioExistente.datos_personales.curp === curp) {
                throw new Error('Ya existe un usuario con ese CURP');
            }
        }
    }
    /**
     * Obtener usuario sin contraseña
     */
    obtenerUsuarioSinContraseña(usuario) {
        const user = usuario.toObject();
        delete user.datos_personales.contraseña;
        return user;
    }
}
exports.default = new UsuarioService();
