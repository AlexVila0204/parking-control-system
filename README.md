# Sistema de Control de Estacionamiento

Sistema completo para gestionar el control de entrada y salida de vehículos en estacionamientos.

## Estructura del Proyecto
```
parking-control-system/
├── backend/          # API REST con Node.js + Express + PostgreSQL
└── frontend/         # Interfaz con React 
```

## 🚀 Inicio Rápido

### Requisitos Previos
- Node.js 18+
- PostgreSQL 14+
- npm o yarn

### Instalación

1. **Clonar el repositorio**
```bash
git clone https://github.com/tu-usuario/parking-control-system.git
cd parking-control-system
```

2. **Configurar Backend**
```bash
cd backend
npm install
cp .env.example .env
# Editar .env con tus credenciales
```

3. **Configurar Base de Datos**
```bash
# Crear base de datos
psql -U postgres -c "CREATE DATABASE parking_controldb;"

# Ejecutar migraciones
npm run db:migrate

# Cargar datos iniciales (opcional)
npm run db:seed
```

4. **Iniciar Backend**
```bash
npm run dev
```

El servidor estará disponible en `http://localhost:5000`

## 📚 Documentación

- [Backend API](./backend/README.md)
- [Frontend](./frontend/README.md) 

##  Testing
```bash
cd backend
npm test
```


## 📄 Licencia

MIT

## 👤 Autor

Alberth Godoy - [@AlexVila0204](https://github.com/AlexVila0204)