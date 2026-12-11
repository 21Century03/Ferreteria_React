import api from './axiosClient';

export async function masVendidos(limite = 5) {
  const { data } = await api.get('/api/v1/reportes/mas-vendidos', { params: { limite } });
  return data;
}

export async function comprasPorCliente() {
  const { data } = await api.get('/api/v1/reportes/compras-por-cliente');
  return data;
}

export async function ventasPorPeriodo(desde, hasta, agrupar) {
  const { data } = await api.get('/api/v1/reportes/ventas', { params: { desde, hasta, agrupar } });
  return data;
}

export async function productosCriticos() {
  const { data } = await api.get('/api/v1/reportes/criticos');
  return data;
}