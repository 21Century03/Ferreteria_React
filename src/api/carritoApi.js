import api from './axiosClient';

export async function listarCarrito() {
  const { data } = await api.get('/api/v1/carrito');
  return data;
}

export async function agregarAlCarrito(codigo, cantidad, metodoEnvio) {
  const cuerpo = { codigo, cantidad };
  if (metodoEnvio) cuerpo.metodo_envio = metodoEnvio;
  const { data } = await api.post('/api/v1/carrito/items', cuerpo);
  return data;
}

export async function cambiarCantidadCarrito(codigo, cantidad) {
  const { data } = await api.patch(`/api/v1/carrito/items/${encodeURIComponent(codigo)}`, { cantidad });
  return data;
}

export async function cambiarEnvioCarrito(codigo, metodoEnvio) {
  const { data } = await api.patch(
    `/api/v1/carrito/items/${encodeURIComponent(codigo)}/envio`,
    { metodo_envio: metodoEnvio }
  );
  return data;
}

export async function quitarDelCarrito(codigo) {
  const { data } = await api.delete(`/api/v1/carrito/items/${encodeURIComponent(codigo)}`);
  return data;
}