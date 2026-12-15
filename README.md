# APABioprode Back

API REST para administrar ligas y torneos de fútbol amateur y formativo. Cubre el ciclo completo de una competencia: registro de organizaciones y personas, alta de equipos y plantillas, configuración de ligas, generación automática del calendario, arbitraje en tiempo real, actas oficiales en PDF, estadísticas y seguimiento del bienestar de los árbitros.

---

## Tabla de contenidos

1. [Descripción general](#descripción-general)
2. [Stack tecnológico](#stack-tecnológico)
3. [Arquitectura](#arquitectura)
4. [Estructura del proyecto](#estructura-del-proyecto)
5. [Modelo de datos](#modelo-de-datos)
6. [Módulos funcionales](#módulos-funcionales)
7. [Referencia de la API](#referencia-de-la-api)
8. [Instalación y ejecución](#instalación-y-ejecución)
9. [Variables de entorno](#variables-de-entorno)
10. [Scripts de mantenimiento](#scripts-de-mantenimiento)
11. [Convenciones](#convenciones)

---

## Descripción general

La plataforma organiza la información por **organización**. Cada organizador tiene una `clave_organizacion` única y todo lo que registra (árbitros, entrenadores, jugadores, observadores, equipos, complejos deportivos y ligas) queda ligado a esa clave.

### Roles del sistema

| Rol | Descripción | Capacidades principales |
|---|---|---|
| Organizador | Administra una organización deportiva | Registra usuarios, equipos, complejos, ligas y calendarios; consulta actas y estadísticas |
| Entrenador | Responsable técnico de uno o más equipos | Registra participantes y observadores; gestiona su plantilla |
| Participante | Jugador inscrito en un equipo | Tiene categoría asignada por edad y género, número de camiseta y estadísticas acumuladas |
| Árbitro | Oficial de partido | Inicia y finaliza partidos, registra eventos, cierra actas y responde formularios de bienestar |
| Observador | Evaluador externo del partido | Genera reportes de observación sobre arbitraje, equipos, público e instalaciones |

### Flujo general de una competencia

```mermaid
flowchart LR
    A["Registro del organizador"] --> B["Alta de árbitros, entrenadores y observadores"]
    B --> C["Alta de equipos y jugadores"]
    C --> D["Registro de complejos y canchas"]
    D --> E["Creación de la liga o torneo"]
    E --> F["Inscripción de equipos, categorías, canchas y árbitros"]
    F --> G["Generación automática del calendario o bracket"]
    G --> H["Arbitraje en tiempo real"]
    H --> I["Cierre de acta y cálculo de estadísticas"]
    I --> J["Actas PDF y formularios de bienestar"]
```

---

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Lenguaje | TypeScript 5 (compilado a ES2020, módulos CommonJS) |
| Runtime | Node.js |
| Framework HTTP | Express 5 |
| Base de datos | MongoDB con Mongoose 8 |
| Autenticación | JSON Web Tokens (`jsonwebtoken`) y `bcrypt` |
| Almacenamiento de archivos | Firebase Cloud Storage (`firebase-admin`) |
| Procesamiento de imágenes | `sharp` |
| Carga de archivos | `multer` |
| Correo transaccional | Resend |
| Generación de documentos | `jspdf`, `jspdf-autotable`, `archiver` (ZIP) |
| Tareas programadas | `node-cron` |
| Importación masiva | `xlsx` |
| Registro de peticiones | `morgan` |

---

## Arquitectura

El backend sigue una arquitectura en capas. Cada petición pasa por middlewares globales, el enrutador del módulo, middlewares específicos (autenticación, carga de archivos, normalización de formularios), el controlador y finalmente la capa de servicios, que contiene la lógica de negocio y accede a MongoDB mediante los modelos de Mongoose.

```mermaid
flowchart TD
    Client["Cliente web o móvil"] -->|"HTTP JSON o multipart"| MW

    subgraph ServidorExpress["Servidor Express"]
        direction TB
        MW["Middlewares globales: morgan, cors, json, fileCleanup"]
        R["Routers por módulo"]
        RMW["Middlewares de ruta: auth, upload, formDataParser"]
        C["Controladores"]
        S["Servicios de negocio"]
        F["Factories, generadores y validadores"]
        M["Modelos Mongoose"]

        MW --> R
        R --> RMW
        RMW --> C
        C --> S
        S --> F
        S --> M
    end

    M --> DB[("MongoDB")]
    S --> FB["Firebase Storage"]
    S --> RS["Resend - correo"]
    S --> PDF["Generador de actas PDF"]
    CRON["node-cron"] --> S
```

### Ciclo de vida de una petición con archivos

```mermaid
sequenceDiagram
    participant C as Cliente
    participant E as Express
    participant A as authRole
    participant U as multer
    participant P as formDataParser
    participant Ctl as Controlador
    participant Svc as Servicio
    participant FB as Firebase Storage
    participant DB as MongoDB
    participant FC as fileCleanup

    C->>E: POST multipart/form-data
    E->>A: Verifica token y rol
    A->>U: Guarda archivos temporales en uploads/
    U->>P: Convierte campos planos en objetos anidados
    P->>Ctl: Petición normalizada
    Ctl->>Svc: Datos validados
    Svc->>FB: Sube imagen optimizada o documento
    FB-->>Svc: URL pública
    Svc->>DB: Persiste el documento
    DB-->>Svc: Documento creado
    Svc-->>Ctl: Resultado
    Ctl-->>C: Respuesta JSON
    E->>FC: Evento finish de la respuesta
    FC->>FC: Elimina los archivos temporales
```

### Patrones aplicados

- **Factory**: `UsuarioFactory` construye el documento de usuario adecuado según el tipo (organizador, participante, entrenador, árbitro u observador). Cada tipo hereda de `UsuarioBase` y define sus propios `datos_especificos`.
- **Generadores de claves**: cada entidad recibe un identificador legible y único (ver [Convenciones](#convenciones)).
- **Validadores por rol**: clases específicas validan los datos de cada tipo de usuario antes de persistirlos.
- **Servicios sin estado**: la lógica de negocio vive en clases de servicio con métodos estáticos o en instancias únicas, separadas de los controladores.

---

## Estructura del proyecto

```text
APABioprode-Back/
├── assets/                  Recursos estáticos (logotipo usado en las actas)
├── src/
│   ├── config/              Conexión a MongoDB e inicialización de Firebase
│   ├── controllers/         Controladores HTTP agrupados por módulo
│   ├── factories/           Fábrica de usuarios por tipo
│   ├── jobs/                Tareas programadas (limpieza de tokens)
│   ├── middleware/          Autenticación, carga y limpieza de archivos, parser de formularios
│   ├── models/
│   │   ├── BD/              Esquemas Mongoose de las entidades
│   │   ├── types/           Tipos de dominio (calendario, jornadas, actas)
│   │   └── user_models/     Clases de usuario (UsuarioBase y especializaciones)
│   ├── routes/              Definición de endpoints por módulo
│   ├── scripts/             Semillas e importadores masivos
│   ├── services/            Lógica de negocio
│   └── index.ts             Punto de entrada del servidor
├── build/                   Salida compilada de TypeScript
├── uploads/                 Almacenamiento temporal de archivos subidos
├── package.json
└── tsconfig.json
```

---

## Modelo de datos

Todos los tipos de usuario se almacenan en la colección `usuarios`, diferenciados por el campo `tipo`. La información propia de cada rol vive en `datos_especificos`.

```mermaid
erDiagram
    USUARIO ||--o{ EQUIPO : entrena
    USUARIO ||--o{ LIGA : organiza
    USUARIO ||--o{ COMPLEJO : administra
    USUARIO ||--o{ JUGADOR_EQUIPO : pertenece_a
    EQUIPO ||--o{ JUGADOR_EQUIPO : tiene
    COMPLEJO ||--|{ CANCHA : contiene
    LIGA ||--o{ CATEGORIA : permite
    LIGA ||--o{ EQUIPO : inscribe
    LIGA ||--o{ CANCHA : utiliza
    LIGA ||--o{ JORNADA : divide_en
    LIGA ||--o{ BRACKET_TORNEO : genera
    JORNADA ||--o{ PARTIDO : agrupa
    BRACKET_TORNEO ||--o{ PARTIDO : agrupa
    CANCHA ||--o{ PARTIDO : alberga
    USUARIO ||--o{ PARTIDO : arbitra
    PARTIDO ||--o{ SANCION : origina
    PARTIDO ||--o{ OBSERVACION : evaluado_en
    PARTIDO ||--o{ FORMULARIO_SATISFACCION : genera
    PREGUNTA_SATISFACCION ||--o{ FORMULARIO_SATISFACCION : alimenta
    USUARIO ||--o{ REFRESH_TOKEN : posee
    USUARIO ||--o{ PASSWORD_RESET_TOKEN : solicita

    USUARIO {
        string tipo
        string clave_organizacion
        string id_usuario
        string estado
    }
    EQUIPO {
        string nombre_equipo
        string clave_organizacion
        string clave_entrenador
        string estado
    }
    LIGA {
        string nombre_liga
        string temporada
        string tipo_competencia
        string tipo_calendario
        string estado
    }
    PARTIDO {
        string codigo_unico
        string id_categoria
        string estado
        boolean acta_cerrada
    }
    CATEGORIA {
        string codigo_categoria
        string genero
        boolean activa
    }
```

### Descripción de las colecciones

| Modelo | Propósito |
|---|---|
| `Usuario` | Datos personales, configuración, seguridad y datos específicos de cada rol |
| `Equipo` | Plantilla, control de números de camiseta (disponibles, ocupados, retirados), estadísticas y disciplina |
| `JugadorEquipo` | Relación jugador-equipo con posición, pie dominante, número, estadísticas e historial de números |
| `Categoria` | Categorías por edad y género (SUB-7 a VETERANOS) con su configuración de juego |
| `Complejo` / `Cancha` | Sedes deportivas, superficie, características y turnos disponibles por día |
| `Liga` | Competencia (liga, torneo o copa), fechas, sistema de puntos y recursos inscritos |
| `Jornada` | Bloque de fechas de una liga con su estado |
| `BracketTorneo` | Rondas y cruces de una competencia eliminatoria por categoría |
| `Partido` | Alineaciones, eventos, resultado, arbitraje, horarios, confirmaciones y metadatos del acta |
| `Sancion` | Suspensiones derivadas de un partido, con control de cumplimiento y apelación |
| `Observacion` | Reporte de un observador sobre arbitraje, equipos, entrenadores, público e instalaciones |
| `CatalogoFalta` / `CatalogoTarjeta` | Catálogos de infracciones y tarjetas basados en el reglamento |
| `CatalogoPreguntasSatisfaccion` | Banco configurable de preguntas para el formulario de bienestar del árbitro |
| `FormularioSatisfaccionArbitro` | Respuestas del árbitro por partido, métricas calculadas y alertas |
| `RefreshToken` | Sesiones activas por usuario |
| `PasswordResetToken` | Códigos de recuperación de contraseña |

---

## Módulos funcionales

### 1. Autenticación y sesiones

La autenticación usa un esquema de dos tokens:

- **Access token** (JWT) para autorizar peticiones mediante el encabezado `Authorization: Bearer <token>`.
- **Refresh token** con vigencia de 7 días, almacenado en la colección `RefreshToken` y enviado también como cookie `httpOnly`.

Al iniciar sesión se revocan los refresh tokens anteriores del usuario. Una tarea programada con `node-cron` elimina diariamente a las 03:00 los tokens expirados.

```mermaid
sequenceDiagram
    participant C as Cliente
    participant API as "/api/auth"
    participant LS as LoginService
    participant DB as MongoDB

    C->>API: POST /login (correo, contrasena)
    API->>LS: loginUsuario
    LS->>DB: Busca usuario activo por correo
    LS->>LS: Compara hash con bcrypt
    LS->>DB: Reemplaza refresh token
    LS-->>C: access_token, refresh_token, usuario

    Note over C,API: Peticiones protegidas
    C->>API: GET /perfil (Bearer access_token)
    API->>LS: Verifica JWT y estado del usuario
    API-->>C: Perfil

    Note over C,API: Expiracion del access token
    C->>API: POST /refresh-token
    API->>LS: Valida token en base de datos
    LS->>DB: Rota el refresh token
    LS-->>C: Nuevo par de tokens

    C->>API: POST /logout
    API->>DB: Revoca refresh tokens
```

**Control de acceso.** El middleware `auth.middleware.ts` provee:

| Middleware | Función |
|---|---|
| `verificarTokenMiddleware` | Valida el JWT y confirma que la cuenta siga activa |
| `requireRole` | Restringe el acceso a uno o varios roles |
| `requireMismaOrganizacion` | Comprueba que el recurso pertenezca a la organización del usuario |
| `requireOwnerOrAdmin` | Permite el acceso al dueño del recurso o a un rol administrador |
| `authRole` / `authRoleOrg` | Combinaciones listas para usar de los anteriores |

### 2. Recuperación de contraseña

```mermaid
flowchart LR
    A["Solicitud con correo"] --> B["Genera código de 8 caracteres"]
    B --> C["Guarda PasswordResetToken con expiración"]
    C --> D["Envía correo con Resend"]
    D --> E["Usuario valida el código"]
    E --> F["Restablece la contraseña con bcrypt"]
    F --> G["Marca el token como usado y envía confirmación"]
```

Los usuarios autenticados también pueden cambiar su contraseña desde `POST /api/password-recovery/auth/change-password`. Las cuentas creadas por un organizador se marcan con `debe_cambiar_contraseña` para obligar el cambio en el primer acceso.

### 3. Gestión de usuarios

- **Registro por rol.** El organizador registra árbitros, entrenadores y participantes; el entrenador también puede registrar participantes y observadores. Cada registro admite documentos adjuntos (foto, INE, acta de nacimiento, permiso del tutor, boleta, RUA, certificaciones o documento de árbitro).
- **Credenciales automáticas.** Se generan la clave del usuario y una contraseña aleatoria, que se envía por correo de bienvenida.
- **Asignación automática de categoría.** Para los participantes se calcula la edad a partir de la fecha de nacimiento y se busca la categoría activa que corresponde a su edad y género.
- **Consultas.** Búsqueda por ID, clave de organización (con paginación), correo, CURP, INE y búsqueda avanzada por filtros.
- **Baja lógica con periodo de gracia.** Las cuentas desactivadas pueden reactivarse durante 30 días; después pueden eliminarse de forma permanente.

```mermaid
stateDiagram-v2
    [*] --> activo : Registro
    activo --> inactivo : Desactivar
    inactivo --> activo : Reactivar dentro de 30 dias
    inactivo --> eliminado : Eliminacion permanente tras periodo de gracia
    activo --> suspendido : Sancion administrativa
    suspendido --> activo : Levantamiento
    eliminado --> [*]
```

### 4. Equipos y plantillas

- Registro de equipos con logotipo y datos de franquicia, ligados a un entrenador y a una organización.
- Control de números de camiseta: cada equipo mantiene listas de números disponibles, ocupados y retirados.
- Alta, baja y transferencia de jugadores entre equipos, cambio de número y consulta de números disponibles.
- Estadísticas por equipo (partidos, goles, puntos) y disciplina (tarjetas amarillas, rojas, azules e incidencias del público).
- La misma política de baja lógica de 30 días que los usuarios, con reportes de equipos próximos a eliminarse y limpieza de equipos vencidos.

### 5. Categorías

Categorías precargadas mediante semilla, con rango de edad, género, duración del partido, tamaño de balón y modalidad (fútbol 7 o fútbol 11).

| Código | Edad |
|---|---|
| SUB-7 | 5 a 7 años |
| SUB-9 | 7 a 9 años |
| SUB-11 | 9 a 11 años |
| SUB-13-M / SUB-13-F | 11 a 13 años |
| SUB-15-M / SUB-15-F | 13 a 15 años |
| SUB-17-M / SUB-17-F | 15 a 17 años |
| LIBRE-M / LIBRE-F | 18 años en adelante |
| VETERANOS-M / VETERANOS-F | 35 años en adelante |

La API permite sugerir la categoría de un jugador y validar si un participante puede competir en una categoría determinada.

### 6. Complejos deportivos y canchas

Cada organización registra sus complejos y las canchas que contienen. Por cancha se define:

- Modalidad: fútbol 5, fútbol 7, fútbol 11, fútbol rápido o futsal.
- Superficie: concreto, pasto sintético, pasto natural, duela o tierra.
- Características: medidas, techado e iluminación.
- Turnos disponibles por día de la semana y precio por turno.
- Estado: activa, inactiva o en mantenimiento.

Los turnos alimentan directamente al generador de calendarios.

### 7. Ligas y torneos

Una liga define su temporada, ubicación, fechas de competencia e inscripción, sistema de puntos (victoria, empate y derrota), duración de los partidos, tipo de calendario (fin de semana, entre semana o mixto) y tipo de competencia (`liga`, `torneo` o `copa`). Para torneos se configura el formato (eliminación simple, eliminación doble o grupos con eliminatoria) y si existe partido por el tercer lugar.

Sobre cada liga se gestionan de forma individual o masiva los **equipos inscritos**, las **categorías permitidas**, las **canchas previstas** y los **árbitros inscritos**.

### 8. Generación automática de calendario

El generador construye las jornadas y asigna a cada partido fecha, horario, cancha y árbitro, respetando las restricciones configuradas.

```mermaid
flowchart TD
    A["Configuración del calendario"] --> B{"Validación de la configuración"}
    B -->|"Inválida"| X["Devuelve errores"]
    B -->|"Válida"| C["Obtiene equipos inscritos por categoría"]
    C --> D["Calcula número de jornadas según formato: ida o ida y vuelta"]
    D --> E["Divide el periodo en bloques de jornada según días permitidos y festivos"]
    E --> F["Construye horarios a partir de los turnos de cada cancha"]
    F --> G["Asigna partidos por categoría y día"]
    G --> H{"Restricciones"}
    H --> H1["Máximo de partidos diarios por equipo"]
    H --> H2["Descanso mínimo entre partidos"]
    H --> H3["Máximo de partidos diarios y descanso por árbitro"]
    H --> H4["Disponibilidad de cancha y horario"]
    H1 --> I["Vista previa de jornadas"]
    H2 --> I
    H3 --> I
    H4 --> I
    I --> J{"Confirmación del organizador"}
    J -->|"Guardar"| K["Persiste jornadas y partidos"]
    J -->|"Cancelar"| L["Descarta la generación"]
```

El módulo ofrece validación previa, vista previa sin guardar, guardado, generación y guardado en un solo paso, configuración por defecto a partir de la liga y cancelación de jornadas. El módulo de jornadas permite además consultar las jornadas de forma unificada y aplicar operaciones de edición por lote.

### 9. Torneos por eliminación (brackets)

Para competencias de tipo torneo se crean brackets vacíos por categoría. El organizador asigna los equipos y los recursos (cancha, horario y árbitro) de cada cruce. Al cerrar el acta de un partido, el sistema verifica en segundo plano si la ronda está completa y propaga automáticamente a los ganadores a la siguiente ronda hasta definir al campeón.

```mermaid
flowchart LR
    A["Crear brackets vacíos"] --> B["Asignar equipos a la primera ronda"]
    B --> C["Asignar cancha, horario y árbitro"]
    C --> D["Partido finalizado con acta cerrada"]
    D --> E{"Ronda completa"}
    E -->|"No"| D
    E -->|"Sí"| F["Propagar ganadores a la siguiente ronda"]
    F --> G{"Final jugada"}
    G -->|"No"| C
    G -->|"Sí"| H["Campeón registrado"]
```

### 10. Arbitraje en tiempo real

Es el núcleo operativo de la plataforma. Solo el árbitro principal asignado puede modificar un partido, y únicamente mientras su acta permanezca abierta.

```mermaid
stateDiagram-v2
    [*] --> programado
    programado --> en_juego : Iniciar con alineaciones completas
    programado --> cancelado
    programado --> suspendido
    en_juego --> suspendido
    en_juego --> finalizado : Finalizar
    finalizado --> acta_cerrada : Cerrar acta
    acta_cerrada --> [*]

    note right of en_juego : Registro de eventos en vivo como goles, faltas, tarjetas, cambios y lesiones
```

**Inicio del partido.** Se valida que ambas alineaciones estén completas: un solo capitán por equipo, números únicos dentro del rango 1 a 99 y posición asignada a cada jugador. Se registran los horarios reales, las condiciones climáticas y las observaciones iniciales.

**Eventos registrables.**

| Evento | Detalle |
|---|---|
| Gol | Anotador, asistencia, penal o autogol; admite anulación |
| Falta | Tipo según catálogo, gravedad y jugador afectado |
| Tarjeta | Amonestación o expulsión, motivo del catálogo y consecuencia; aplica también a entrenadores |
| Cambio | Jugador saliente y entrante |
| Lesión | Jugador y descripción |
| Conducta del entrenador | Registro disciplinario con posible tarjeta asociada |
| Tiempo extra | Minutos añadidos por periodo |
| Incidencia | Eventos genéricos del partido |

Los eventos pueden corregirse durante el partido: es posible modificar el minuto o eliminar un evento. Cada cambio incrementa la versión del acta (`metadata.version_acta`).

**Finalización.** Se calcula la hora de término real (o se usa la indicada por el árbitro), la duración y el posible retraso; se recalculan el resultado y las estadísticas a partir de los eventos y, opcionalmente, se cierra el acta.

```mermaid
sequenceDiagram
    participant Arb as Árbitro
    participant API as "/api/partidos"
    participant FP as FinalizarPartidoService
    participant ST as ActualizarEstadisticasService
    participant TS as TorneoService
    participant DB as MongoDB

    Arb->>API: POST /:id/finalizar
    API->>FP: finalizarPartido
    FP->>DB: Valida árbitro, estado y acta
    FP->>FP: Calcula duración real y resultado final
    FP->>DB: Guarda partido y evento de finalización
    alt Torneo con acta cerrada
        FP-->>TS: verificarYAvanzarSiCompleta (asincrono)
    end
    FP->>ST: actualizarEstadisticasCompletas
    ST->>DB: Actualiza estadísticas de equipos y jugadores
    FP-->>Arb: Partido finalizado
```

### 11. Actas de partido

El sistema genera el acta oficial de cada partido en PDF, con el logotipo de la organización, los datos del encuentro, alineaciones, eventos, resultado y firmas. Las actas pueden descargarse:

- Por partido, como un archivo PDF individual.
- Por jornada o por liga completa, empaquetadas en un archivo ZIP.
- Como datos estructurados en JSON para que el cliente las presente.

### 12. Formularios de bienestar del árbitro

Al terminar un partido se crean formularios de satisfacción para los árbitros participantes, con una vigencia de 48 horas. Las preguntas provienen de un catálogo configurable organizado en categorías (emocional, incidentes, ambiente, desempeño, apoyo y general) y admiten escalas, respuestas sí/no, texto libre u opción múltiple, así como preguntas condicionales.

```mermaid
flowchart TD
    A["Partido finalizado"] --> B["Se crean formularios por árbitro, vigencia de 48 horas"]
    B --> C{"El árbitro responde a tiempo"}
    C -->|"No"| D["Estado: expirado"]
    C -->|"Sí"| E["Se guardan las respuestas"]
    E --> F["Cálculo de métricas por categoría"]
    F --> G{"Respuesta menor o igual al umbral de alerta"}
    G -->|"Sí"| H["Genera alerta y marca seguimiento requerido"]
    G -->|"No"| I["Formulario completado"]
    H --> J["El organizador registra el seguimiento"]
```

El módulo incluye historial y tendencias por árbitro, estadísticas globales y la administración completa del catálogo de preguntas (alta, edición, orden, activación y desactivación).

### 13. Almacenamiento de archivos

Los archivos se reciben con `multer` (máximo 5 MB por archivo) en un directorio temporal. Las imágenes se redimensionan a un máximo de 1200 x 1200 px y se convierten a JPEG con `sharp` antes de subirse a Firebase Cloud Storage, que devuelve una URL pública. Al terminar cada respuesta, el middleware `fileCleanup` elimina los archivos temporales del servidor.

---

## Referencia de la API

Todas las rutas usan el prefijo `/api`. Los parámetros de ruta se indican con `:`.

<details>
<summary><strong>Autenticación</strong> - <code>/api/auth</code></summary>

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/login` | Inicio de sesión |
| POST | `/refresh-token` | Renovación del access token |
| POST | `/logout` | Cierre de sesión (requiere token) |
| GET | `/perfil` | Perfil del usuario autenticado |
| GET | `/verify-token` | Verificación del token |
| GET | `/health` | Estado del servicio |

</details>

<details>
<summary><strong>Recuperación de contraseña</strong> - <code>/api/password-recovery</code></summary>

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/auth/forgot-password` | Solicita el código de recuperación |
| POST | `/auth/validate-token` | Valida el código |
| POST | `/auth/reset-password` | Restablece la contraseña |
| POST | `/auth/change-password` | Cambia la contraseña (requiere token) |

</details>

<details>
<summary><strong>Registro de usuarios</strong> - <code>/api</code></summary>

| Método | Ruta | Roles permitidos |
|---|---|---|
| POST | `/usuarios/organizador/registrar` | Usuario autenticado |
| POST | `/usuarios/registrar/:tipo` | Organizador |
| POST | `/arbitros/registrar` | Organizador |
| POST | `/entrenadores/registrar` | Organizador |
| POST | `/participantes/registrar` | Organizador, entrenador |
| POST | `/usuarios/observador/registrar` | Organizador, entrenador |
| POST | `/organizadores/registrar` | Registro de organizador |

</details>

<details>
<summary><strong>Consulta y actualización de usuarios</strong></summary>

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/arbitros` | Lista de árbitros |
| GET | `/api/arbitros/:id` | Árbitro por ID |
| GET | `/api/arbitros/clave/:clave_organizacion/paginado` | Árbitros de una organización |
| GET | `/api/arbitros/verificar-correo/:correo` | Verifica correo |
| GET | `/api/arbitros/verificar-curp/:curp` | Verifica CURP |
| PUT | `/api/arbitros/:id` | Actualiza árbitro |
| GET | `/api/entrenadores` | Lista de entrenadores |
| GET | `/api/entrenadores/:id` | Entrenador por ID |
| GET | `/api/entrenadores/clave/:clave_organizacion` | Entrenadores de una organización |
| GET | `/api/entrenadores/clave/:clave_organizacion/paginado` | Entrenadores paginados |
| GET | `/api/entrenadores/verificar-correo/:correo` | Verifica correo |
| GET | `/api/entrenadores/verificar-curp/:curp` | Verifica CURP |
| PUT | `/api/entrenadores/:id` | Actualiza entrenador |
| GET | `/api/observadores` | Lista de observadores |
| GET | `/api/observadores/:id` | Observador por ID |
| GET | `/api/observadores/clave/:clave_organizacion` | Observadores de una organización |
| GET | `/api/observadores/verificar-correo/:correo` | Verifica correo |
| GET | `/api/observadores/verificar-curp/:curp` | Verifica CURP |
| PUT | `/api/observadores/:id` | Actualiza observador |
| GET | `/api/participantes/minimal` | Lista resumida de participantes |
| GET | `/api/participantes/resumen-sin-equipo` | Participantes sin equipo |
| GET | `/api/participantes/clave/paginado` | Participantes paginados por organización |
| GET | `/api/participantes/:id` | Participante por ID |
| GET | `/api/participantes/correo/:correo` | Participante por correo |
| GET | `/api/participantes/curp/:curp` | Participante por CURP |
| PUT | `/api/participantes/:id` | Actualiza participante |
| GET | `/api/usuarios/organizadores/:tipo` | Usuarios por tipo |
| GET | `/api/usuarios/organizadores/:tipo/clave/:clave` | Usuarios por tipo y organización |
| GET | `/api/usuarios/organizadores/organizador/id/:id` | Organizador por ID |
| GET | `/api/usuarios/organizadores/organizador/correo/:correo` | Organizador por correo |
| GET | `/api/usuarios/organizadores/organizador/curp/:curp` | Organizador por CURP |
| GET | `/api/usuarios/organizadores/organizador/ine/:ine` | Organizador por INE |
| POST | `/api/usuarios/organizadores/:tipo/buscar-avanzado` | Búsqueda avanzada |

</details>

<details>
<summary><strong>Ciclo de vida de cuentas</strong> - <code>/api/usuarios</code></summary>

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/desactivar/:id` | Desactiva la cuenta |
| GET | `/reactivar/:id` | Reactiva la cuenta |
| DELETE | `/eliminar-permanentemente/:id` | Elimina la cuenta tras el periodo de gracia |
| GET | `/estado-eliminacion/:id` | Días transcurridos y restantes |
| GET | `/estadisticas-eliminacion` | Resumen de cuentas en proceso de eliminación |

</details>

<details>
<summary><strong>Equipos</strong> - <code>/api</code></summary>

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/equipo/registrar` | Registra un equipo con logotipo |
| GET | `/equipo/` | Lista de equipos |
| GET | `/equipo/id/:id` | Equipo por ID |
| GET | `/equipo/clave/:clave_organizacion` | Equipo por clave |
| GET | `/equipo/nombre/:nombre` | Equipo por nombre |
| GET | `/equipo/organizador/:id` | Equipos de un organizador |
| GET | `/equipo/entrenador/:id` | Equipos de un entrenador |
| PUT | `/equipo/:identificador` | Actualiza un equipo |
| PATCH | `/equipo/:identificador/desactivar` | Baja lógica |
| PATCH | `/equipo/:identificador/reactivar` | Reactivación |
| DELETE | `/equipo/:identificador/eliminar` | Eliminación permanente |
| GET | `/equipo/:identificador/estado-eliminacion` | Estado de eliminación |
| GET | `/equipos/proximos-a-eliminar` | Equipos entre 25 y 30 días desactivados |
| GET | `/equipos/estadisticas-eliminacion` | Resumen de eliminaciones |
| POST | `/equipos/limpiar-vencidos` | Elimina equipos vencidos |

</details>

<details>
<summary><strong>Jugadores en equipos</strong> - <code>/api/jugadores-equipo</code></summary>

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/equipos/:idEquipo/jugadores` | Plantilla de un equipo |
| GET | `/jugadores/:idJugador/equipo` | Equipo actual de un jugador |
| POST | `/equipos/:idEquipo/jugadores/:idJugador` | Alta de jugador |
| DELETE | `/equipos/:idEquipo/jugadores/:idJugador` | Baja de jugador |
| PUT | `/jugadores/:idJugador/cambiar-equipo` | Transferencia |
| PUT | `/equipos/:idEquipo/jugadores/:idJugador/cambiar-numero` | Cambio de número |
| GET | `/equipos/:idEquipo/numeros-disponibles` | Números disponibles |
| POST | `/equipos/:idEquipo/retirar-numero` | Retira un número |
| GET | `/:id` | Relación por ID |
| PUT | `/:id` | Edita la relación |

</details>

<details>
<summary><strong>Categorías</strong> - <code>/api/categorias</code></summary>

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/activas` | Categorías activas |
| GET | `/sugerir` | Sugiere la categoría según edad y género |
| GET | `/:id` | Categoría por ID |
| POST | `/validar` | Valida un participante en una categoría |

</details>

<details>
<summary><strong>Complejos y canchas</strong> - <code>/api/canchas</code></summary>

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/` | Registra un complejo con sus canchas |
| PUT | `/actualizar-lugar` | Actualiza complejo y canchas |
| GET | `/org/:clave` | Complejos de una organización |
| GET | `/:id` | Detalle de complejo |
| GET | `/cancha/:id` | Detalle de cancha |
| DELETE | `/:id` | Baja de complejo |
| DELETE | `/cancha/:id` | Baja de cancha |

</details>

<details>
<summary><strong>Ligas</strong> - <code>/api/ligas</code></summary>

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/registrar` | Crea una liga |
| GET | `/` | Lista de ligas |
| GET | `/organizador/:clave` | Ligas de un organizador |
| GET | `/:id` | Detalle de liga |
| GET | `/:id/complementos` | Liga con recursos asociados |
| GET | `/:id/debug` | Diagnóstico de la liga |
| GET, PUT | `/:id/equipos` | Consulta o agrega equipos |
| DELETE | `/:id/equipos/:claveEquipo` | Retira un equipo |
| POST | `/:id/eliminar/equipos` | Retira varios equipos |
| GET, PUT | `/:id/canchas` | Consulta o agrega canchas |
| POST | `/:id/canchas` | Agrega una cancha |
| DELETE | `/:id/canchas/:canchaId` | Retira una cancha |
| GET, PUT | `/:id/categorias` | Consulta o agrega categorías |
| DELETE | `/:id/categorias/:idCategoria` | Retira una categoría |
| POST | `/:id/categorias/eliminar` | Retira varias categorías |
| GET, PUT | `/:id/arbitros` | Consulta o agrega árbitros |
| DELETE | `/:id/arbitros/:claveArbitro` | Retira un árbitro |
| POST | `/:id/arbitros/eliminar` | Retira varios árbitros |

</details>

<details>
<summary><strong>Calendario y torneos</strong> - <code>/api/calendar</code></summary>

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/validar-configuracion` | Valida la configuración |
| POST | `/generar-preview` | Genera una vista previa |
| POST | `/guardar` | Guarda las jornadas generadas |
| POST | `/generar-guardar` | Genera y guarda en un paso |
| GET | `/config-default/:idLiga` | Configuración sugerida para la liga |
| POST | `/cancelar` | Cancela jornadas |
| POST | `/:idLiga/torneo/brackets-vacios` | Crea brackets vacíos |
| GET | `/:idLiga/torneo/:idCategoria/bracket` | Consulta el bracket |
| PATCH | `/:idLiga/torneo/partido/:idPartido/equipos` | Asigna equipos a un cruce |
| PATCH | `/:idLiga/torneo/partido/:idPartido/recursos` | Asigna cancha, horario y árbitro |
| GET | `/:idLiga/torneo/:idCategoria/disponibles/:numeroRonda` | Equipos disponibles para una ronda |
| PUT | `/:idLiga/torneo/:idCategoria/partido/:idPartido` | Edita un partido del bracket |

</details>

<details>
<summary><strong>Jornadas</strong> - <code>/api/jornadas</code></summary>

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/jornadas-unificado/:idLiga` | Jornadas de una liga con sus partidos |
| POST | `/procesar-operaciones` | Aplica operaciones de edición por lote |
| POST | `/guardar-jornadas` | Guarda jornadas nuevas |

</details>

<details>
<summary><strong>Partidos y arbitraje</strong> - <code>/api/partidos</code></summary>

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/catalogo/faltas` | Catálogo de faltas |
| GET | `/catalogo/tarjetas` | Catálogo de tarjetas |
| GET | `/` | Todos los partidos |
| GET | `/liga/:idLiga` | Partidos de una liga |
| GET | `/arbitro/:idUsuario` | Partidos de un árbitro |
| GET | `/jornada/:idJornada` | Partidos de una jornada |
| GET | `/jornada/:idJornada/categoria/:idCategoria` | Partidos por jornada y categoría |
| GET | `/equipo/:idEquipo` | Partidos de un equipo |
| GET | `/:id` | Detalle del partido |
| GET | `/:id/estado` | Estado del partido |
| GET | `/:id/puede-iniciar` | Verifica si puede iniciarse |
| GET | `/:id/puede-terminar` | Verifica si puede finalizarse |
| POST | `/:id/iniciar` | Inicia el partido con alineaciones |
| POST | `/:id/finalizar` | Finaliza el partido |
| GET | `/:id/integrantes` | Integrantes de ambos equipos |
| GET | `/:id/eventos` | Eventos registrados |
| GET, POST | `/:id/goles`, `/:id/gol` | Consulta o registra goles |
| POST | `/:id/gol/anular` | Anula un gol |
| GET, POST | `/:id/faltas`, `/:id/falta` | Consulta o registra faltas |
| GET, POST | `/:id/tarjetas`, `/:id/tarjeta` | Consulta o registra tarjetas |
| POST | `/:id/cambio` | Registra un cambio |
| POST | `/:id/lesion` | Registra una lesión |
| POST | `/:id/conducta-entrenador` | Registra la conducta del entrenador |
| POST | `/:id/tiempo-extra` | Registra tiempo adicional |
| POST | `/:id/incidencia` | Registra una incidencia |
| PATCH | `/:id/evento/:indexEvento/minuto` | Corrige el minuto de un evento |
| DELETE | `/:id/evento/:indexEvento/:idArbitro` | Elimina un evento |
| POST | `/:id/actualizar-estadisticas` | Recalcula estadísticas |

</details>

<details>
<summary><strong>Actas</strong> - <code>/api/actas</code></summary>

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/partido/:partidoId` | Acta en PDF |
| GET | `/partido/:partidoId/datos` | Datos del acta en JSON |
| GET | `/jornada/:jornadaId` | Actas de una jornada (ZIP) |
| GET | `/liga/:ligaId` | Actas de una liga (ZIP) |

</details>

<details>
<summary><strong>Formularios de bienestar</strong> - <code>/api/formulario</code></summary>

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/preguntas` | Lista de preguntas |
| POST | `/preguntas` | Crea una pregunta |
| POST | `/preguntas/seed` | Carga el catálogo inicial |
| GET | `/preguntas/formulario` | Formulario completo |
| GET | `/preguntas/activas` | Preguntas activas |
| GET | `/preguntas/estadisticas` | Estadísticas del catálogo |
| PUT | `/preguntas/reordenar` | Reordena preguntas |
| GET, PUT | `/preguntas/:codigo` | Consulta o actualiza una pregunta |
| PATCH | `/preguntas/:codigo/activar` | Activa una pregunta |
| PATCH | `/preguntas/:codigo/desactivar` | Desactiva una pregunta |
| POST | `/formularios/partido/:idPartido` | Crea los formularios de un partido |
| GET | `/formularios/pendientes/:idArbitro` | Formularios pendientes |
| GET | `/formularios/historial/:idArbitro` | Historial del árbitro |
| GET | `/formularios/tendencias/:idArbitro` | Tendencias del árbitro |
| GET | `/formularios/:id` | Formulario para responder |
| POST | `/formularios/:id/respuestas` | Envía las respuestas |
| GET | `/formularios/seguimiento` | Formularios que requieren seguimiento |
| PATCH | `/formularios/:id/seguimiento` | Registra el seguimiento |
| GET | `/estadisticas` | Estadísticas generales |

</details>

---

## Instalación y ejecución

### Requisitos

- Node.js 18 o superior
- MongoDB 6 o superior (local o en la nube)
- Proyecto de Firebase con Cloud Storage habilitado
- Cuenta de Resend para el envío de correos

### Pasos

1. Clonar el repositorio e instalar las dependencias:

   ```bash
   git clone <url-del-repositorio>
   cd APABioprode-Back
   npm install
   ```

2. Colocar la cuenta de servicio de Firebase en la raíz del proyecto con el nombre `firebase-credentials.json`.

3. Crear el archivo `.env` (ver [Variables de entorno](#variables-de-entorno)).

4. Cargar los catálogos iniciales:

   ```bash
   npm run seed:categorias
   npm run seed:faltas
   ```

5. Compilar y ejecutar en desarrollo. El script `build` ejecuta el compilador en modo observación, por lo que se usan dos terminales:

   ```bash
   # Terminal 1: compilación continua de src/ hacia build/
   npm run build

   # Terminal 2: servidor con recarga automática
   npm run dev
   ```

6. Para producción, compilar una vez y arrancar:

   ```bash
   npx tsc
   npm start
   ```

El servidor escucha en el puerto definido por `PORT` (por defecto `3006`).

### Scripts disponibles

| Script | Comando | Descripción |
|---|---|---|
| `build` | `tsc -w` | Compila TypeScript en modo observación |
| `dev` | `nodemon build/index.js` | Ejecuta el servidor compilado con recarga automática |
| `start` | `node build/index.js` | Ejecuta el servidor compilado |
| `seed:categorias` | `ts-node src/scripts/seed-categorias.ts` | Carga el catálogo de categorías |
| `seed:faltas` | `ts-node src/scripts/seed-catalogos-arbitrajes.ts` | Carga los catálogos de faltas y tarjetas |

---

## Variables de entorno

| Variable | Obligatoria | Descripción |
|---|---|---|
| `PORT` | No | Puerto HTTP. Por defecto `3006` |
| `MONGODB_URI` | Sí | Cadena de conexión a MongoDB. Por defecto `mongodb://localhost:27017/liga` |
| `JWT_SECRET` | Sí | Secreto de firma de los JWT |
| `FIREBASE_STORAGE_BUCKET` | Sí | Bucket de Firebase Cloud Storage |
| `RESEND_API_KEY` | Sí | Clave de la API de Resend |
| `NODE_ENV` | No | `development` muestra detalles de error; `production` activa cookies seguras |

Ejemplo:

```env
PORT=3006
MONGODB_URI=mongodb://localhost:27017/apabioprode
JWT_SECRET=cambiar-por-un-secreto-robusto
FIREBASE_STORAGE_BUCKET=mi-proyecto.firebasestorage.app
RESEND_API_KEY=re_xxxxxxxxxxxxxxxx
NODE_ENV=development
```

---

## Scripts de mantenimiento

| Script | Descripción |
|---|---|
| `src/scripts/seed-categorias.ts` | Inserta o actualiza las trece categorías oficiales |
| `src/scripts/seed-catalogos-arbitrajes.ts` | Inserta el catálogo de faltas (infracciones leves, temerarias, con fuerza excesiva, DOGSO, conducta violenta, entre otras) y el de tarjetas |
| `src/scripts/importar-jugadores.ts` | Importa jugadores de forma masiva desde un archivo Excel |

### Importación masiva de jugadores

```bash
npx ts-node src/scripts/importar-jugadores.ts
```

El script solicita la ruta del archivo `.xlsx` y detecta las columnas por nombre de forma flexible. Columnas requeridas: nombre, fecha de nacimiento, sexo, `id_equipo` y `clave_organizacion`; la categoría es opcional y, si no se indica, se calcula automáticamente. Por cada fila crea el usuario participante, asigna un número de camiseta disponible en el equipo indicado y registra la relación jugador-equipo, lo que permite cargar varios equipos en una sola ejecución.

```mermaid
flowchart LR
    A["Archivo Excel"] --> B["Lectura de la primera hoja"]
    B --> C["Detección de columnas"]
    C --> D{"Columnas obligatorias presentes"}
    D -->|"No"| E["Aborta con error"]
    D -->|"Sí"| F["Por cada fila"]
    F --> G["Valida equipo y organización"]
    G --> H["Calcula categoría"]
    H --> I["Crea participante"]
    I --> J["Asigna número de camiseta"]
    J --> K["Crea relación jugador-equipo"]
    K --> L["Resumen final"]
```

---

## Convenciones

### Claves de identificación

Cada entidad recibe una clave legible derivada del nombre, con un contador incremental para evitar colisiones.

| Entidad | Formato |
|---|---|
| Organizador | `ORG-<NOMBRE><NNN>-<APELLIDOS><AÑO>` |
| Árbitro | `ARB-<NOMBRE><NNN>-<APELLIDOS><AÑO>` |
| Entrenador | `ENT-<NOMBRE><NNN>-<APELLIDOS><AÑO>` |
| Participante | `PAR-<NOMBRE><NNN>-<APELLIDOS><AÑO>` |
| Observador | `OBS-<NOMBRE><NNN>-<APELLIDOS><AÑO>` |
| Equipo | `EQP-<NOMBRE>-<AÑO><NNN>` |

### Formato de respuesta

Los servicios devuelven una estructura uniforme:

```json
{
  "success": true,
  "message": "Descripción del resultado",
  "data": {},
  "errors": []
}
```

En caso de error se responde con el código HTTP correspondiente (`400`, `401`, `403`, `404` o `500`), `success: false` y el detalle en `message` o `errors`. Con `NODE_ENV=development` se incluye además el mensaje técnico del error.


---

# BioProde Backend (API REST - Local & Railway / Cloud)

Backend unificado en **Node.js + Express + TypeScript + MongoDB + Firebase Storage**, listo para ejecutarse **tanto en desarrollo local como en Railway, Render o Docker** desde el mismo repositorio (sin proyectos separados).

---

## Ejecución Local

1. Instala dependencias:
   ```bash
   npm install
   ```
2. Crea `.env` a partir de `.env.example`:
   ```bash
   cp .env.example .env
   ```
3. Coloca `firebase-credentials.json` en la raíz **o** configura `FIREBASE_SERVICE_ACCOUNT_JSON` en `.env`.
4. Inicia el servidor en modo desarrollo (recarga automática con `ts-node` + `nodemon`):
   ```bash
   npm run dev
   ```
   O compila y ejecuta en modo producción local:
   ```bash
   npm run build
   npm start
   ```
5. Verifica salud del servidor en: `http://localhost:3006/health`

---

## Despliegue Directo en Railway (mismo repositorio)

El repositorio incluye `railway.json` y `Dockerfile` listos para despliegue automático:
- **Build Command:** `npm run build` (`tsc`, compilación única sin modo watch)
- **Start Command:** `npm start` (`node build/index.js`)
- **Healthcheck Path:** `/health`
- **Host / Puerto:** `0.0.0.0` y `process.env.PORT` asignado automáticamente por Railway

### Variables de entorno requeridas en Railway (`Variables`)

| Variable | Descripción |
| :--- | :--- |
| `NODE_ENV` | `production` |
| `MONGODB_URI` | Cadena de conexión de MongoDB Atlas o plugin MongoDB de Railway (también acepta `MONGO_URI`) |
| `JWT_SECRET` | Clave secreta fuerte para firma de tokens JWT |
| `FIREBASE_STORAGE_BUCKET` | `bioprode-7de8a.firebasestorage.app` |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Contenido JSON de la cuenta de servicio de Firebase (en una sola línea o Base64). *Alternativa: `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL` y `FIREBASE_PRIVATE_KEY`.* |
| `RESEND_API_KEY` | API key de Resend para envío de correos (recomendado en Railway donde SMTP suele bloquearse) |
| `EMAIL_FROM` | Remitente opcional (por defecto `Bioprode <soporte@bioprode.org>`) |
| `CORS_ORIGIN` | `*` (por defecto) o lista de orígenes permitidos separados por coma |