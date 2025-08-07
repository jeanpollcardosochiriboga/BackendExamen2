# Sistema de Reserva de Canchas

Este proyecto es un backend para un sistema de reserva de canchas deportivas. Permite a los usuarios registrarse, iniciar sesión y realizar reservas de las diferentes canchas disponibles. El sistema utiliza autenticación básica mediante un identificador de usuario en los encabezados de las solicitudes.

## Características

- Gestión de usuarios (registro, inicio de sesión, actualización de perfil)
- Gestión de canchas (4 canchas disponibles)
- Sistema de reservas con validación de disponibilidad
- Validación para evitar conflictos, sobreuso o tiempos muertos
- API RESTful con Express y MySQL

## Requisitos previos

- Node.js (v12 o superior)
- MySQL

## Instalación

1. Clonar el repositorio
2. Instalar dependencias:

```bash
npm install
```

3. Configurar variables de entorno: crear un archivo `.env` en la raíz del proyecto con el siguiente contenido:

```
# Base de datos
DB_HOST=localhost
DB_USER=tu_usuario
DB_PASSWORD=tu_contraseña
DB_NAME=examen2_backend

# Configuración del servidor
PORT=8000

# Configuración de bcrypt
BCRYPT_ROUNDS=10
```

4. Iniciar el servidor:

```bash
npm run dev
```

5. Inicializar las canchas por defecto:

```bash
npm run setup-canchas
```

## Estructura del proyecto

```
├── config/              # Configuración de la base de datos
├── controllers/         # Controladores para las rutas
├── middlewares/         # Middlewares para la aplicación
├── models/              # Modelos de la base de datos
├── routes/              # Definición de rutas
├── scripts/             # Scripts de utilidad
├── .env                 # Variables de entorno
├── package.json         # Dependencias y scripts
├── server.js            # Punto de entrada de la aplicación
└── README.md            # Documentación
```

## Autenticación

Este sistema utiliza autenticación básica. Cuando un usuario inicia sesión, recibe un `userId` que debe ser incluido en los encabezados de las solicitudes posteriores:

1. Iniciar sesión con `POST /api/usuarios/login` proporcionando correo y contraseña.
2. El servidor responderá con un objeto que contiene `userId`.
3. Para las rutas protegidas, incluir este ID en el encabezado `user-id` de las solicitudes.

Ejemplo:
```
Headers:
{
  "user-id": "1"
}
```

## Endpoints de la API

### Usuarios

- `GET /api/usuarios` - Obtener todos los usuarios
- `GET /api/usuarios/:id` - Obtener un usuario por ID
- `POST /api/usuarios` - Crear un nuevo usuario
- `PUT /api/usuarios/:id` - Actualizar un usuario
- `DELETE /api/usuarios/:id` - Eliminar un usuario
- `POST /api/usuarios/login` - Iniciar sesión (devuelve userId para usar en el header 'user-id')

### Canchas

- `GET /api/canchas` - Obtener todas las canchas
- `GET /api/canchas/:id` - Obtener una cancha por ID
- `POST /api/canchas` - Crear una nueva cancha
- `PUT /api/canchas/:id` - Actualizar una cancha
- `DELETE /api/canchas/:id` - Eliminar una cancha
- `POST /api/canchas/inicializar` - Inicializar las 4 canchas por defecto

### Reservas

- `GET /api/reservas` - Obtener todas las reservas
- `GET /api/reservas/:id` - Obtener una reserva por ID
- `GET /api/reservas/usuario/:usuarioId` - Obtener reservas por usuario
- `GET /api/reservas/cancha/:canchaId` - Obtener reservas por cancha
- `POST /api/reservas/disponibilidad` - Verificar disponibilidad de una cancha
- `POST /api/reservas` - Crear una nueva reserva
- `PUT /api/reservas/:id/estado` - Actualizar el estado de una reserva
- `DELETE /api/reservas/:id` - Eliminar una reserva

## Autor

Jean Cardoso

## Licencia

ISC
