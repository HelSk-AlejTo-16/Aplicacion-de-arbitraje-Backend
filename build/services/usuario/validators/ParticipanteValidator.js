"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ParticipanteValidator = void 0;
const getCategoria_service_1 = __importDefault(require("../../../services/categoria/get/getCategoria.service"));
const UsuarioValidator_1 = __importDefault(require("./UsuarioValidator"));
class ParticipanteValidator {
    // ============================================
    // 🆕 VALIDACIÓN DE CURP COMPLETO
    // ============================================
    /**
     * Valida que el CURP coincida con los datos personales
     */
    validarCURPCompleto(curp, nombre, apellidoP, apellidoM, fechaNacimiento, genero) {
        const errores = [];
        // Normalizar y limpiar datos
        const curpLimpio = curp.toUpperCase().trim();
        const nombreLimpio = this.normalizarTexto(nombre);
        const apellidoPLimpio = this.normalizarTexto(apellidoP);
        const apellidoMLimpio = this.normalizarTexto(apellidoM);
        // 1. Validar formato básico
        if (!/^[A-Z]{4}[0-9]{6}[HM][A-Z]{5}[0-9A-Z][0-9]$/.test(curpLimpio)) {
            errores.push('El formato del CURP no es válido');
            return { valido: false, errores };
        }
        // 2. Extraer componentes del CURP
        const curpApellidoP = curpLimpio.charAt(0);
        const curpVocalApellidoP = curpLimpio.charAt(1);
        const curpApellidoM = curpLimpio.charAt(2);
        const curpNombre = curpLimpio.charAt(3);
        const curpFecha = curpLimpio.substring(4, 10); // AAMMDD
        const curpSexo = curpLimpio.charAt(10); // H o M
        // 3. Validar apellido paterno (primera letra y primera vocal)
        if (apellidoPLimpio.length > 0) {
            const primeraLetraApellidoP = apellidoPLimpio.charAt(0);
            if (curpApellidoP !== primeraLetraApellidoP) {
                errores.push(`La primera letra del apellido paterno (${primeraLetraApellidoP}) no coincide con el CURP (${curpApellidoP})`);
            }
            const primeraVocal = this.obtenerPrimeraVocalInterna(apellidoPLimpio);
            if (primeraVocal && curpVocalApellidoP !== primeraVocal) {
                errores.push(`La primera vocal interna del apellido paterno (${primeraVocal}) no coincide con el CURP (${curpVocalApellidoP})`);
            }
        }
        // 4. Validar apellido materno (primera letra)
        if (apellidoMLimpio.length > 0) {
            const primeraLetraApellidoM = apellidoMLimpio.charAt(0);
            if (curpApellidoM !== primeraLetraApellidoM) {
                errores.push(`La primera letra del apellido materno (${primeraLetraApellidoM}) no coincide con el CURP (${curpApellidoM})`);
            }
        }
        // 5. Validar nombre (primera letra)
        if (nombreLimpio.length > 0) {
            const primeraLetraNombre = this.obtenerPrimeraLetraUtil(nombreLimpio);
            if (curpNombre !== primeraLetraNombre) {
                errores.push(`La primera letra del nombre (${primeraLetraNombre}) no coincide con el CURP (${curpNombre})`);
            }
        }
        // 6. Validar fecha de nacimiento
        const año = fechaNacimiento.getFullYear().toString().slice(-2);
        const mes = (fechaNacimiento.getMonth() + 1).toString().padStart(2, '0');
        const dia = fechaNacimiento.getDate().toString().padStart(2, '0');
        const fechaEsperada = año + mes + dia;
        if (curpFecha !== fechaEsperada) {
            errores.push(`La fecha de nacimiento (${fechaEsperada}) no coincide con el CURP (${curpFecha})`);
        }
        // 7. Validar género
        const sexoCURP = genero === 'masculino' ? 'H' : 'M';
        if (curpSexo !== sexoCURP) {
            errores.push(`El género (${genero}) no coincide con el CURP (${curpSexo})`);
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    /**
     * Normaliza texto para comparación con CURP
     */
    normalizarTexto(texto) {
        return texto
            .toUpperCase()
            .trim()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '') // Quitar acentos
            .replace(/Ñ/g, 'N')
            .replace(/[^A-Z]/g, '');
    }
    /**
     * Obtiene la primera vocal interna de una palabra
     */
    obtenerPrimeraVocalInterna(palabra) {
        const vocales = ['A', 'E', 'I', 'O', 'U'];
        // Buscar desde la segunda letra en adelante
        for (let i = 1; i < palabra.length; i++) {
            if (vocales.includes(palabra.charAt(i))) {
                return palabra.charAt(i);
            }
        }
        return null;
    }
    /**
     * Obtiene la primera letra útil del nombre (excluyendo prefijos comunes)
     */
    obtenerPrimeraLetraUtil(nombre) {
        const palabras = nombre.split(' ');
        const prefijosExcluidos = ['MARIA', 'JOSE', 'MA', 'J', 'DE', 'DEL', 'LA', 'LOS', 'LAS'];
        for (const palabra of palabras) {
            if (palabra.length > 0 && !prefijosExcluidos.includes(palabra)) {
                return palabra.charAt(0);
            }
        }
        // Si todos son prefijos, usar el primero
        return palabras[0]?.charAt(0) || 'X';
    }
    // ============================================
    // MÉTODOS EXISTENTES
    // ============================================
    validarDatosParticipante(datos) {
        const errores = [];
        // Validar documentos
        this.validarDocumentos(datos.documentos, errores);
        // Validar datos del tutor
        this.validarDatosTutor(datos.datos_tutor, errores);
        // Validar categoría (solo formato)
        this.validarFormatoCategoria(datos.categoria, errores);
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    validarActualizacionParticipante(datos) {
        const errores = [];
        if (datos.datos_personales) {
            if (datos.datos_personales.correo && !UsuarioValidator_1.default.validarEmail(datos.datos_personales.correo)) {
                errores.push('El formato del correo no es válido');
            }
            if (datos.datos_personales.telefono) {
                if (!/^[0-9]{10}$/.test(datos.datos_personales.telefono)) {
                    errores.push('El teléfono debe tener 10 dígitos');
                }
            }
            if (datos.datos_personales.contraseña && datos.datos_personales.contraseña.length < 8) {
                errores.push('La contraseña debe tener al menos 8 caracteres');
            }
            if (datos.datos_personales.genero && !['masculino', 'femenino'].includes(datos.datos_personales.genero)) {
                errores.push('El género debe ser: masculino o femenino');
            }
            if (datos.datos_personales.fecha_nacimiento) {
                const fecha = new Date(datos.datos_personales.fecha_nacimiento);
                if (isNaN(fecha.getTime())) {
                    errores.push('El formato de fecha_nacimiento no es válido');
                }
                const edad = this.calcularEdad(fecha);
                if (edad < 5) {
                    errores.push('El participante debe tener al menos 5 años');
                }
            }
            if (datos.datos_personales.curp) {
                if (!/^[A-Z]{4}[0-9]{6}[HM][A-Z]{5}[0-9A-Z][0-9]$/.test(datos.datos_personales.curp)) {
                    errores.push('El formato del CURP no es válido');
                }
            }
            if (datos.datos_personales.lugar_residencia) {
                const validacionResidencia = this.validarLugarResidenciaActualizacion(datos.datos_personales.lugar_residencia);
                if (!validacionResidencia.valido && validacionResidencia.errores) {
                    errores.push(...validacionResidencia.errores);
                }
            }
        }
        if (datos.datos_tutor) {
            const validacionTutor = this.validarActualizacionTutor(datos.datos_tutor);
            if (!validacionTutor.valido && validacionTutor.errores) {
                errores.push(...validacionTutor.errores);
            }
        }
        if (datos.documentos) {
            const validacionDocumentos = this.validarActualizacionDocumentos(datos.documentos);
            if (!validacionDocumentos.valido && validacionDocumentos.errores) {
                errores.push(...validacionDocumentos.errores);
            }
        }
        if (datos.categoria?.id_categoria) {
            if (!this.esObjectIdValido(datos.categoria.id_categoria)) {
                errores.push('El ID de categoría no es válido');
            }
        }
        if (datos.estado && !['activo', 'inactivo', 'suspendido'].includes(datos.estado)) {
            errores.push('El estado debe ser: activo, inactivo o suspendido');
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    validarActualizacionTutor(datos_tutor) {
        const errores = [];
        if (datos_tutor.nombre_completo !== undefined) {
            if (!datos_tutor.nombre_completo || datos_tutor.nombre_completo.trim().length < 5) {
                errores.push('El nombre completo del tutor debe tener al menos 5 caracteres');
            }
        }
        if (datos_tutor.telefono !== undefined) {
            if (!/^[0-9]{10}$/.test(datos_tutor.telefono)) {
                errores.push('El teléfono del tutor debe tener 10 dígitos');
            }
        }
        if (datos_tutor.correo !== undefined) {
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos_tutor.correo)) {
                errores.push('El correo del tutor no es válido');
            }
        }
        if (datos_tutor.parentesco !== undefined) {
            const parentescosValidos = ['padre', 'madre', 'tutor_legal', 'abuelo', 'abuela', 'tio', 'tia', 'otro'];
            if (!parentescosValidos.includes(datos_tutor.parentesco)) {
                errores.push(`Parentesco inválido. Debe ser uno de: ${parentescosValidos.join(', ')}`);
            }
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    validarActualizacionDocumentos(documentos) {
        const errores = [];
        const camposDocumento = ['permiso_tutor', 'ine_tutor', 'acta_nacimiento', 'boleta_calificacion', 'RUA'];
        camposDocumento.forEach(campo => {
            if (documentos[campo] !== undefined && typeof documentos[campo] !== 'string') {
                errores.push(`El documento ${campo} debe ser una ruta válida`);
            }
        });
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    validarLugarResidenciaActualizacion(lugar) {
        const errores = [];
        if (lugar.municipio !== undefined && !lugar.municipio) {
            errores.push('El municipio no puede estar vacío');
        }
        if (lugar.estado !== undefined && !lugar.estado) {
            errores.push('El estado no puede estar vacío');
        }
        if (lugar.pais !== undefined && !lugar.pais) {
            errores.push('El país no puede estar vacío');
        }
        if (lugar.codigo_postal !== undefined) {
            if (!/^[0-9]{5}$/.test(lugar.codigo_postal)) {
                errores.push('El código postal debe tener 5 dígitos');
            }
        }
        return {
            valido: errores.length === 0,
            errores: errores.length > 0 ? errores : undefined
        };
    }
    async validarActualizacionConCategoria(datos, datosActuales) {
        const errores = [];
        try {
            const fechaNacimiento = datos.datos_personales?.fecha_nacimiento
                ? new Date(datos.datos_personales.fecha_nacimiento)
                : new Date(datosActuales.datos_personales.fecha_nacimiento);
            const genero = datos.datos_personales?.genero
                ? datos.datos_personales.genero
                : datosActuales.datos_personales.genero;
            const id_categoria = datos.categoria?.id_categoria
                ? datos.categoria.id_categoria
                : datosActuales.categoria.id_categoria;
            const edad = this.calcularEdad(fechaNacimiento);
            const validacion = await getCategoria_service_1.default.validarParticipanteCategoria(id_categoria, edad, genero);
            if (!validacion.valido && validacion.errores) {
                errores.push(...validacion.errores);
            }
            return {
                valido: errores.length === 0,
                errores: errores.length > 0 ? errores : undefined,
                data: validacion.categoria
            };
        }
        catch (error) {
            return {
                valido: false,
                errores: [error.message || 'Error al validar la categoría']
            };
        }
    }
    validarDocumentos(documentos, errores) {
        if (!documentos) {
            errores.push('Los documentos son requeridos');
            return;
        }
        // COMENTADO TEMPORALMENTE PARA PRUEBAS
        console.log('⚠️ Documentos faltantes (modo prueba):', {
            acta: !documentos.acta_nacimiento,
            permiso: !documentos.permiso_tutor,
            ine: !documentos.ine_tutor
        });
    }
    validarDatosTutor(datos_tutor, errores) {
        if (!datos_tutor) {
            errores.push('Los datos del tutor son requeridos');
            return;
        }
        if (!datos_tutor.nombre_completo || datos_tutor.nombre_completo.trim().length < 5) {
            errores.push('El nombre completo del tutor es requerido (mínimo 5 caracteres)');
        }
        if (!datos_tutor.telefono) {
            errores.push('El teléfono del tutor es requerido');
        }
        else if (!/^[0-9]{10}$/.test(datos_tutor.telefono)) {
            errores.push('El teléfono del tutor debe tener 10 dígitos');
        }
        if (!datos_tutor.correo) {
            errores.push('El correo del tutor es requerido');
        }
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(datos_tutor.correo)) {
            errores.push('El correo del tutor no es válido');
        }
        const parentescosValidos = ['padre', 'madre', 'tutor_legal', 'abuelo', 'abuela', 'tio', 'tia', 'otro'];
        if (!datos_tutor.parentesco) {
            errores.push('El parentesco es requerido');
        }
        else if (!parentescosValidos.includes(datos_tutor.parentesco)) {
            errores.push(`Parentesco inválido. Debe ser uno de: ${parentescosValidos.join(', ')}`);
        }
    }
    validarFormatoCategoria(categoria, errores) {
        if (!categoria) {
            errores.push('La categoría es requerida');
            return;
        }
        if (!categoria.id_categoria) {
            errores.push('El ID de categoría es requerido');
        }
        if (categoria.id_categoria && !this.esObjectIdValido(categoria.id_categoria)) {
            errores.push('El ID de categoría no es válido');
        }
    }
    async validarConCategoria(datos) {
        const errores = [];
        try {
            const edad = this.calcularEdad(new Date(datos.datos_personales.fecha_nacimiento));
            const genero = datos.datos_personales.genero;
            const id_categoria = datos.categoria.id_categoria;
            if (edad < 5) {
                errores.push('El participante debe tener al menos 5 años');
            }
            const validacion = await getCategoria_service_1.default.validarParticipanteCategoria(id_categoria, edad, genero);
            if (!validacion.valido && validacion.errores) {
                errores.push(...validacion.errores);
            }
            return {
                valido: errores.length === 0,
                errores: errores.length > 0 ? errores : undefined,
                data: validacion.categoria
            };
        }
        catch (error) {
            return {
                valido: false,
                errores: [error.message || 'Error al validar la categoría']
            };
        }
    }
    calcularEdad(fechaNacimiento) {
        const hoy = new Date();
        let edad = hoy.getFullYear() - fechaNacimiento.getFullYear();
        const mes = hoy.getMonth() - fechaNacimiento.getMonth();
        if (mes < 0 || (mes === 0 && hoy.getDate() < fechaNacimiento.getDate())) {
            edad--;
        }
        return edad;
    }
    esObjectIdValido(id) {
        return /^[0-9a-fA-F]{24}$/.test(id);
    }
}
exports.ParticipanteValidator = ParticipanteValidator;
exports.default = new ParticipanteValidator();
