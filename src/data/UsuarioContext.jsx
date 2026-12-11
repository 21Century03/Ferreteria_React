import { createContext, useContext, useEffect, useState } from "react"
import { login, obtenerPerfil } from "../api/authApi"
import { guardarToken, borrarToken, leerToken } from "../api/axiosClient"
import { listarVistos, registrarVistoApi } from "../api/vistosApi"
import { listarCompras } from "../api/comprasApi"

const UsuarioContext = createContext(null)

export function UsuarioProvider(props) {
  const [usuario, setUsuario] = useState(null)
  // true mientras se valida con /api/auth/me un token guardado (evita parpadeos y redirecciones falsas)
  const [cargando, setCargando] = useState(() => Boolean(leerToken()))
  const [vistos, setVistos] = useState([])
  const [compras, setCompras] = useState([])

  useEffect(() => {
    if (!leerToken()) return
    obtenerPerfil()
      .then(setUsuario)
      .catch(() => borrarToken())
      .finally(() => setCargando(false))
  }, [])

  useEffect(() => {
    const alExpirar = () => setUsuario(null)
    window.addEventListener("sesion-expirada", alExpirar)
    return () => window.removeEventListener("sesion-expirada", alExpirar)
  }, [])

  // Vistos y compras viven en la base de datos: se cargan al iniciar sesión y se limpian al salir
  useEffect(() => {
    if (!usuario) {
      setVistos([])
      setCompras([])
      return
    }
    listarVistos()
      .then(setVistos)
      .catch((error) => console.error("Error cargando vistos:", error))
    listarCompras()
      .then(setCompras)
      .catch((error) => console.error("Error cargando compras:", error))
  }, [usuario?.id])

  const iniciarSesion = async (email, password) => {
    const { accessToken } = await login(email, password)
    guardarToken(accessToken)
    try {
      const perfil = await obtenerPerfil()
      setUsuario(perfil)
      return perfil
    } catch (error) {
      borrarToken()
      throw error
    }
  }

  const cerrarSesion = () => {
    borrarToken()
    setUsuario(null)
  }

  const registrarVisto = async (codigo) => {
    if (!usuario) {
      return
    }
    try {
      setVistos(await registrarVistoApi(codigo))
    } catch (error) {
      console.error("Error registrando visto:", error)
    }
  }

  const recargarCompras = async () => {
    setCompras(await listarCompras())
  }

  const valor = {
    usuario: usuario,
    cargando: cargando,
    actualizarUsuario: setUsuario,
    vistos: vistos,
    compras: compras,
    iniciarSesion: iniciarSesion,
    cerrarSesion: cerrarSesion,
    registrarVisto: registrarVisto,
    recargarCompras: recargarCompras,
  }

  return (
    <UsuarioContext.Provider value={valor}>
      {props.children}
    </UsuarioContext.Provider>
  )
}

export function useUsuario() {
  return useContext(UsuarioContext)
}