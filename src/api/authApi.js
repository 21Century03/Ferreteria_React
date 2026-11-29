import api from './axiosClient';

export async function login(email, password) {
  const { data } = await api.post('/api/v1/auth/login', { email, password });
  return data; // { accessToken, tokenType, expiresIn, usuario }
}

export async function registrar(datos) {
  const cuerpo = { ...datos };
  if (!cuerpo.telefono) delete cuerpo.telefono;
  const { data } = await api.post('/api/v1/auth/register', cuerpo);
  return data;
}

export async function obtenerPerfil() {
  const { data } = await api.get('/api/v1/auth/me');
  return data; // { id, nombre, email, telefono, rol, rol_id, activo }
}
