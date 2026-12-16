import api from './axiosClient';

export async function listarCategorias() {
  const { data } = await api.get('/api/v1/categorias');
  return data;
}

export async function crearCategoria(nombre) {
  const { data } = await api.post('/api/v1/categorias', { nombre });
  return data;
}

export async function renombrarCategoria(id, nombre) {
  const { data } = await api.put(`/api/v1/categorias/${id}`, { nombre });
  return data;
}

export async function eliminarCategoria(id) {
  const { data } = await api.delete(`/api/v1/categorias/${id}`);
  return data;
}