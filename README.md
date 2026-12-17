# Frontend - Ferretería Los Maestros

## 1. Identificación

| Campo | Detalle |
| --- | --- |
| **Proyecto** | Aplicación Web SPA (Evaluación Parcial 2 / Integración Parcial 3) |
| **Asignatura / Sección** | Desarrollo Fullstack II · Sección 005D |
| **Caso de estudio** | Ferretería Los Maestros |
| **Integrantes** | Matías Pizarro (`ma.pizarroz@duocuc.cl`) · Juan Jara (`j.jara3@duocuc.cl`) · Isahac Zapata (`isah.zapata@duocuc.cl`) |
| **Repositorio Backend** | https://github.com/Jotax33/BackendFerreteriaMaestros.git |

## 2. Descripción del caso

Ferretería Los Maestros es un negocio familiar ubicado en La Serena, Región de Coquimbo, con 22 años de trayectoria. Es atendido por el dueño, su hijo y 2 empleados de planta. Comercializa materiales de construcción, herramientas eléctricas y manuales, artículos de gasfitería, electricidad y ferretería general, atendiendo tanto a clientes particulares como a contratistas y maestros de obra.

## 3. Estructura del proyecto

El proyecto sigue una arquitectura basada en Atomic Design para la organización de sus componentes de interfaz:

```text
src/
├── Assets/          Recursos estáticos e imágenes
├── Data/            Datos locales y catálogo base (productos.js)
├── Service/         Servicios de consumo de datos y futura integración API REST
├── Styles/          Hojas de estilo globales y personalizaciones
├── components/
│   ├── atoms/       Componentes básicos e indivisibles (botones, inputs, etiquetas)
│   ├── molecules/   Agrupaciones simples de átomos (tarjetas de producto, buscadores)
│   ├── organisms/   Secciones complejas de interfaz (barra de navegación, catálogo, carrito)
│   └── templates/   Estructuras de disposición de página
└── pages/           Vistas principales de la aplicación
```

## 4. Tecnologías utilizadas

- **React + Vite:** Biblioteca principal de interfaz y entorno de empaquetado.
- **React Bootstrap:** Sistema de grillas y componentes responsivos.
- **Vitest:** Framework de pruebas unitarias y de componentes.

## 5. Ejecución local y pruebas

**Requisitos previos:** Tener instalado Node.js (v18 o superior) y npm.

**Instalación de dependencias:**

```bash
npm install
```

**Iniciar servidor de desarrollo:**

```bash
npm run dev
```

**Ejecutar suite de pruebas:**

```bash
npm run test
```

## 6. Documentación y enlaces complementarios

- **Carpeta de Drive (enlace carpeta ETF):** https://drive.google.com/drive/folders/1QQqW365clmMUFIEWIqPQRQM4gOW2Atwf?usp=sharing
- ** Video ETF:** https://drive.google.com/file/d/1J4wp9V9Yks60cIAfpRyrjFmx8pJx2Hxu/view?usp=sharing
- **Repositorio Backend (Node.js + Express + PostgreSQL):** https://github.com/Jotax33/BackendFerreteriaMaestros/tree/main
