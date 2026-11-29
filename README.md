# Nativa Energía

Tienda educativa organizada como dos proyectos independientes en el mismo repositorio:

- `api/`: monolito Node.js + Express, API REST en capas y SQLite local de `node:sqlite`.
- `front/`: React + Next.js 16.4.6, con exportación estática a HTML, CSS y JavaScript.

Los archivos HTML, CSS y Sass originales de la Evidencia 2 permanecen en la raíz como referencia histórica; la aplicación de esta entrega es `front/`.

## Requisitos

- Node.js 22.13.0 o posterior (se recomienda Node 22 LTS actualizado).
- npm incluido con Node.js.
- No se utiliza Docker.

## Instalación y ejecución

Abra dos terminales en VS Code, ambas en la carpeta raíz del proyecto.

### 1. Instalar e iniciar la API

En la primera terminal:

```bash
cd api
npm install
npm run crear-bd
npm start
```

La API queda disponible en `http://localhost:3001`. `crear-bd` crea `api/datos/tienda.db`, las tablas `productos`, `pedidos` y `detalle_pedidos`, y carga ocho productos de tres categorías. Puede ejecutarse de nuevo sin duplicar la carga inicial. El archivo de base de datos está excluido de Git; cada integrante lo genera localmente.

### 2. Instalar e iniciar el frontend en desarrollo

En la segunda terminal:

```bash
cd front
npm install
npm run dev
```

Abra `http://localhost:3000`. Mantenga la API activa. En el catálogo se consultan los productos de la API; el carrito envía pedidos y `/admin/` permite crear y eliminar productos. Si la API no está disponible, la interfaz muestra un mensaje en pantalla.

### 3. Generar y servir la versión estática

La exportación estática genera los archivos publicables en `front/out/`:

```bash
cd front
npm run build
```

La aplicación exportada no necesita un servidor Next.js. Para que las peticiones del navegador lleguen a la API, configure `NEXT_PUBLIC_API_URL` **antes** de compilar (por ejemplo, `http://localhost:3001` para una demostración local). Sirva `out/` con un servidor de archivos estáticos que entregue `index.html` para `/`, `catalogo/index.html` para `/catalogo/` y `admin/index.html` para `/admin/`. La API permite por defecto orígenes locales en el puerto 3000; para otra URL estática, defina `ORIGENES_PERMITIDOS` en la terminal de la API como una lista separada por comas.

## Arquitectura y persistencia

```text
Navegador (React / Next exportado)
  Inicio | /catalogo/ [Encabezado, Filtros, TarjetaProducto, Carrito]
         | /admin/ [formulario y tabla]
         | lib/api.js -- fetch + JSON --> Express /api/*
                                         Rutas --> Servicios --> Repositorios --> SQLite
                                         JSON <-- HTTP <-- reglas <-- SQL
```

- Rutas: `api/src/rutas/` asigna métodos HTTP y estados.
- Servicios: `api/src/servicios/` valida datos, calcula ahorros y totales.
- Repositorios: `api/src/repositorios/` concentra las consultas SQL.
- Base de datos local: `api/datos/tienda.db` (generada, no versionada).

## Endpoints

Todos los cuerpos y respuestas se intercambian como JSON.

| Método | Ruta | Respuesta correcta | Errores principales |
|---|---|---|---|
| GET | `/api/productos?categoria=solar` | 200, `{ "productos": [...] }` | 400 categoría inválida |
| GET | `/api/productos/:id` | 200, `{ "producto": {...} }` | 400 id inválido; 404 no existe |
| POST | `/api/productos` | 201, `{ "producto": {...} }` | 400 datos inválidos |
| PUT | `/api/productos/:id` | 200, `{ "producto": {...} }` | 400 datos/id inválidos; 404 no existe |
| DELETE | `/api/productos/:id` | 200, `{ "mensaje": "Producto eliminado correctamente." }` | 400 id inválido o producto usado en pedido; 404 no existe |
| POST | `/api/pedidos` | 201, `{ "pedido": {...} }` | 400 nombre, carrito o producto inválido |
| GET | `/api/pedidos` | 200, `{ "pedidos": [...] }` | — |

Abra `api/pruebas.http` en VS Code con REST Client. Incluye una solicitud inválida que debe devolver 400, además de ejemplos de los endpoints. `npm test` ejecuta pruebas unitarias del servicio de productos.

## Seguridad de dependencias

Las versiones directas están fijadas sin `^`. Next.js se actualizó de `16.4.3` a `16.4.6` tras detectar con `npm audit` una vulnerabilidad moderada en el rango que incluye `16.4.3`; la versión final no muestra hallazgos de auditoría. Para verificar las dependencias de cada aplicación, ejecute:

```bash
cd api
npm audit
cd ../front
npm audit
```

En esta revisión, `api/` y `front/` reportaron **0 vulnerabilidades**. `next` se actualizó de `16.4.3` a `16.4.6` después de que la primera auditoría detectara avisos moderados en `16.4.3`. Las versiones directas están fijadas sin `^`. La entrega no usa Server Actions ni `use cache`.

## Integrante

Juan Sebastián Molina — gestión integral del desarrollo, planeación, diseño, implementación y pruebas.

## Informe de la entrega

El documento `informe-ea3.pdf` incluye la arquitectura, los ejemplos JSON y estados de todos los endpoints, los conceptos utilizados y capturas del catálogo, el pedido confirmado, la administración, las respuestas HTTP y las dos auditorías.

## Publicar la etiqueta

Después de confirmar en el repositorio del equipo que están los cambios y los tres commits propios requeridos:

```bash
git tag ea3
git push origin ea3
```
