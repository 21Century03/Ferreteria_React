import api from './axiosClient';

export async function listarUsuarios() {
  const { data } = await api.get('/api/v1/usuarios');
  return data;
}

// POST administrativo: solo un Administrador puede crear usuarios con rol.
export async function crearUsuario(datos) {
  const { data } = await api.post('/api/v1/usuarios', datos);
  return data.usuario;
}

export async function editarUsuario(id, cambios) {
  const { data } = await api.put(`/api/v1/usuarios/${id}`, cambios);
  return data.usuario;
}

export async function eliminarUsuario(id) {
  await api.delete(`/api/v1/usuarios/${id}`);
}
