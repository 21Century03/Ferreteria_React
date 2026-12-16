import api from './axiosClient';

// Traduce fila de PostgreSQL al formato que usan las vistas actuales de React
export function adaptarDesdeApi(p) {
  return {
    "Código": p.codigo,
    "Categoría": p.categoria,
    "Subcategoría": p.subcategoria || "",
    "Nombre del producto": p.nombre,
    "Marca": p.marca || "",
    "Unidad": p.unidad || "unidad",
    "P. Compra (CLP)": String(p.precio_compra),
    "P. Venta (CLP)": String(p.precio_venta),
    "Stock": String(p.stock),
    "Stock mínimo": String(p.stock_minimo),
    "Destacado": Boolean(p.destacado),
  };
}

// Traduce desde el formulario/objeto de React al payload que espera el Backend
export function adaptarHaciaApi(p) {
  return {
    codigo: p.codigo ?? p["Código"],
    nombre: p.nombre ?? p["Nombre del producto"],
    categoria: p.categoria ?? p["Categoría"],
    subcategoria: p.subcategoria ?? p["Subcategoría"] ?? "",
    marca: p.marca ?? p["Marca"] ?? "",
    unidad: p.unidad ?? p["Unidad"] ?? "unidad",
    precio_compra: Number(p.precio_compra ?? p["P. Compra (CLP)"] ?? 0),
    precio_venta: Number(p.precio_venta ?? p["P. Venta (CLP)"] ?? 0),
    stock: Number(p.stock ?? p["Stock"] ?? 0),
    stock_minimo: Number(p.stock_minimo ?? p["Stock mínimo"] ?? 0),
    destacado: Boolean(p.destacado ?? p["Destacado"] ?? false),
  };
}

export async function listarProductos() {
  const { data } = await api.get('/api/v1/productos');
  return data.map(adaptarDesdeApi);
}

export async function obtenerProducto(codigo) {
  const { data } = await api.get(`/api/v1/productos/${encodeURIComponent(codigo)}`);
  return adaptarDesdeApi(data);
}

export async function crearProducto(producto) {
  const { data } = await api.post('/api/v1/productos', adaptarHaciaApi(producto));
  return adaptarDesdeApi(data.producto);
}

export async function editarProducto(codigo, cambios) {
  const { data } = await api.put(
    `/api/v1/productos/${encodeURIComponent(codigo)}`,
    adaptarHaciaApi({ ...cambios, codigo })
  );
  return adaptarDesdeApi(data.producto);
}

export async function eliminarProductoApi(codigo) {
  await api.delete(`/api/v1/productos/${encodeURIComponent(codigo)}`);
}