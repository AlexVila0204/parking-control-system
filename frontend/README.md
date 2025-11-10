# Frontend - Sistema de Control de Estacionamiento

Interfaz web desarrollada con React + Vite para gestionar el sistema de estacionamiento.

## Tecnologías

- **React** 18.x
- **Vite** - Build tool
- **React Router DOM** - Navegación
- **Axios** - Cliente HTTP
- **Context API** - Gestión de estado

## Instalación
```bash
# Instalar dependencias
npm install
```

## Configuración

Crea un archivo `.env` en la raíz del frontend:
```env
VITE_API_URL=http://localhost:5000/api
```


##  Scripts Disponibles
```bash
# Desarrollo 
npm run dev

```

## 📂 Estructura del Proyecto
```
src/
├── components/
│   ├── Auth/           # Login, autenticación
│   ├── Parking/        # Dashboard, entrada, salida, etc.
│   ├── Admin/          # Gestión de usuarios
│   └── Layout/         # Navbar, rutas protegidas
├── services/
│   └── api.js          # Configuración de Axios y servicios
├── context/
│   └── AuthContext.jsx # Context de autenticación
├── utils/
│   └── formatters.js   # Utilidades de formato
├── App.jsx
└── main.jsx
```

## Credenciales de Prueba

- **Admin**: `admin` / `Admin123!`
- **Guardia**: `guardia1` / `User123!`
