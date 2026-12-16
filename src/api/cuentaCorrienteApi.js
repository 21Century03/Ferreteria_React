import api from './axiosClient';

export async function miCuenta() {
  const { data } = await api.get('/api/v1/cuenta-corriente/mi');
  return data;
}

export async function listarCuentas() {
  const { data } = await api.get('/api/v1/cuenta-corriente');
  return data;
}

export async function actualizarCuenta(id, habilitado, limiteCredito) {
  const { data } = await api.patch(`/api/v1/cuenta-corriente/${id}`, {
    habilitado,
    limite_credito: limiteCredito,
  });
  return data;
}

export async function registrarPago(id) {
  const { data } = await api.post(`/api/v1/cuenta-corriente/${id}/pago`);
  return data;
}