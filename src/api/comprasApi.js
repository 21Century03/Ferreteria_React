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
export async function finalizarCompraApi() {
  const { data } = await api.post('/api/v1/compras');
  return adaptarCompra(data.compra);
}