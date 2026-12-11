import api from './axiosClient';

// Ambas funciones devuelven la lista de vistos: [{ codigo, visto_en }]
export async function listarVistos() {
  const { data } = await api.get('/api/v1/vistos');
  return data;
}

export async function registrarVistoApi(codigo) {
  const { data } = await api.post(`/api/v1/vistos/${encodeURIComponent(codigo)}`);
  return data;
}