import api from './axiosClient';

// El backend devuelve la fecha en formato ISO; la vista la muestra en formato chileno.
function adaptarCompra(c) {
  return { ...c, fecha: new Date(c.fecha).toLocaleDateString('es-CL') };
}

export async function listarCompras() {
  const { data } = await api.get('/api/v1/compras');
  return data.map(adaptarCompra);
}

// Finaliza la compra con lo que hay en el carrito guardado en la BD.
export async function finalizarCompraApi(datos = {}) {
  const { data } = await api.post('/api/v1/compras', datos);
  return adaptarCompra(data.compra);
}
export const obtenerCobertura = async () => (await api.get('/api/v1/compras/cobertura')).data;
export const obtenerCompra = async (id) => adaptarCompra((await api.get(`/api/v1/compras/${id}`)).data);
export const listarGestion = async (estado) =>
  (await api.get('/api/v1/compras/gestion', { params: estado ? { estado } : {} })).data.map(adaptarCompra);
export const cambiarEstadoCompra = async (id, estado) =>
  adaptarCompra((await api.patch(`/api/v1/compras/${id}/estado`, { estado })).data);
export const listarComprasDeUsuario = async (id) =>
  (await api.get(`/api/v1/compras/usuario/${id}`)).data.map(adaptarCompra);