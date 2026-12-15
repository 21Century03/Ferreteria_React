import api from './axiosClient';

export async function enviarMensaje(datos) {
  const { data } = await api.post('/api/v1/contacto', datos);
  return data;
}