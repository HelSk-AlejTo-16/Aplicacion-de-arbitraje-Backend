"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.actualizarObservador = void 0;
const actualizarObservadorservice_1 = __importDefault(require("../../../services/usuario/observador/actualizarObservadorservice"));
const firebase_service_1 = require("../../../services/firebase/firebase.service");
const actualizarObservador = async (req, res) => {
    try {
        const { id } = req.params;
        const body = { ...req.body };
        // 0. HELPER PARA BUSCAR VALORES (Igual que en Participantes)
        const encontrarValor = (rutasPosibles) => {
            for (const ruta of rutasPosibles) {
                if (body[ruta] !== undefined && body[ruta] !== null)
                    return body[ruta];
            }
            return undefined;
        };
        // 1. FIREBASE STORAGE
        const files = (req.files || {});
        let fotoNuevaUrl = null;
        if (Object.keys(files).length > 0) {
            const observadorActual = await actualizarObservadorservice_1.default.obtenerObservadorPorId(id);
            if (!observadorActual) {
                res.status(404).json({ success: false, message: 'Observador no encontrado' });
                return;
            }
            if (files['foto']?.[0]) {
                const urlActual = observadorActual.datos_personales?.foto || '';
                if (urlActual) {
                    const pathViejo = firebase_service_1.FirebaseStorageService.obtenerPathDeUrl(urlActual);
                    if (pathViejo)
                        await firebase_service_1.FirebaseStorageService.eliminarArchivo(pathViejo);
                }
                const resultado = await firebase_service_1.FirebaseStorageService.subirArchivo(files['foto'][0].path, 'observadores/fotos');
                fotoNuevaUrl = resultado.url;
            }
        }
        // 2. ESTRUCTURAR DATOS
        const datosActualizar = {};
        const datosPersonales = {};
        // Mapeo de campos básicos
        const camposPersonales = ['nombre', 'curp', 'correo', 'telefono', 'lugar_nacimiento'];
        camposPersonales.forEach(campo => {
            const val = encontrarValor([campo, `datos_personales.${campo}`]);
            if (val !== undefined)
                datosPersonales[campo] = val;
        });
        // Apellidos (manejo de nombres largos de Flutter)
        const apellido_p = encontrarValor(['apellido_paterno', 'apellido_p', 'datos_personales.apellido_p']);
        if (apellido_p !== undefined)
            datosPersonales.apellido_p = apellido_p;
        const apellido_m = encontrarValor(['apellido_materno', 'apellido_m', 'datos_personales.apellido_m']);
        if (apellido_m !== undefined)
            datosPersonales.apellido_m = apellido_m;
        const fecha_n = encontrarValor(['fecha_nacimiento', 'datos_personales.fecha_nacimiento']);
        if (fecha_n !== undefined)
            datosPersonales.fecha_nacimiento = fecha_n;
        const lugarNac = encontrarValor(['lugar_nacimiento', 'datos_personales.lugar_nacimiento']);
        if (lugarNac !== undefined)
            datosPersonales.lugar_nacimiento = lugarNac;
        // Foto
        if (fotoNuevaUrl)
            datosPersonales.foto = fotoNuevaUrl;
        // Sexo Normalizado
        const sexoInput = encontrarValor(['sexo', 'genero', 'datos_personales.sexo']);
        if (sexoInput !== undefined) {
            const s = sexoInput.toString().toLowerCase().trim();
            if (['h', 'hombre', 'masculino'].includes(s))
                datosPersonales.sexo = 'H';
            else if (['m', 'mujer', 'femenino'].includes(s))
                datosPersonales.sexo = 'M';
        }
        // Lugar de Residencia
        const lugarResidencia = {};
        const camposDireccion = ['calle', 'colonia', 'municipio', 'estado', 'pais', 'cp'];
        camposDireccion.forEach(campo => {
            const val = encontrarValor([campo, `datos_personales.lugar_residencia.${campo}`]);
            if (val !== undefined)
                lugarResidencia[campo] = val;
        });
        if (Object.keys(lugarResidencia).length > 0)
            datosPersonales.lugar_residencia = lugarResidencia;
        if (Object.keys(datosPersonales).length > 0)
            datosActualizar.datos_personales = datosPersonales;
        // Configuración
        const idioma = encontrarValor(['idioma', 'configuracion.idioma']);
        if (idioma !== undefined)
            datosActualizar.configuracion = { idioma };
        // Estado Usuario
        const estado = encontrarValor(['estado_usuario', 'estado']);
        if (estado !== undefined)
            datosActualizar.estado = estado;
        // 3. ACTUALIZAR
        const ObservadorActualizado = await actualizarObservadorservice_1.default.actualizarObservador(id, datosActualizar);
        if (!ObservadorActualizado) {
            res.status(404).json({ success: false, message: 'Observador no encontrado' });
            return;
        }
        res.status(200).json({
            success: true,
            message: 'Observador actualizado exitosamente',
            data: actualizarObservadorservice_1.default.obtenerUsuarioSinContraseña(ObservadorActualizado)
        });
    }
    catch (error) {
        console.error(' Error:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};
exports.actualizarObservador = actualizarObservador;
