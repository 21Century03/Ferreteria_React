import { createContext, useContext, useEffect, useState } from "react"
import { agregarVisto, crearCompra } from "../Service/FuncionesUsuario"
import { login, obtenerPerfil } from "../api/authApi"
import { guardarToken, borrarToken, leerToken } from "../api/axiosClient"

const UsuarioContext = createContext(null)

function cargarGuardado(clave, valorInicial) {
  try {
    const guardado = localStorage.getItem(clave)
    if (guardado) {
      return JSON.parse(guardado)
    }
    return valorInicial
  } catch (error) {
    return valorInicial
  }
}

export function UsuarioProvider(props) {
  const [usuario, setUsuario] = useState(null)
  // true mientras se valida con /api/auth/me un token guardado (evita parpadeos y redirecciones falsas)
  const [cargando, setCargando] = useState(() => Boolean(leerToken()))
  const [vistos, setVistos] = useState(() => cargarGuardado("vistos", []))
  const [compras, setCompras] = useState(() => cargarGuardado("compras", []))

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

  useEffect(() => {
    localStorage.setItem("vistos", JSON.stringify(vistos))
  }, [vistos])

  useEffect(() => {
    localStorage.setItem("compras", JSON.stringify(compras))
  }, [compras])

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

  const registrarVisto = (codigo) => {
    if (!usuario) {
      return
    }
    setVistos((actual) => agregarVisto(actual, usuario.email, codigo))
  }

  const registrarCompra = (items, subtotal, totalConIva) => {
    if (!usuario) {
      return
    }
    setCompras((actual) => [
      crearCompra(usuario.email, items, subtotal, totalConIva),
      ...actual,
    ])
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
    registrarCompra: registrarCompra,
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