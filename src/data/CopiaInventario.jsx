import { createContext, useContext, useEffect, useState } from "react"
import { total as calcularTotal, calcularCostoEnvio } from "../Service/Funciones"
import {
  listarProductos,
  crearProducto as apiCrearProducto,
  editarProducto as apiEditarProducto,
  eliminarProductoApi,
} from "../api/productosApi"
import {
  listarCarrito,
  agregarAlCarrito,
  cambiarCantidadCarrito,
  cambiarEnvioCarrito,
  quitarDelCarrito,
} from "../api/carritoApi"
import { finalizarCompraApi } from "../api/comprasApi"
import { mensajeDeError } from "../api/axiosClient"
import { useUsuario } from "./UsuarioContext"

const InventarioContext = createContext(null)

export function InventarioProvider(props) {
  const { usuario } = useUsuario()
  const [productos, setProductos] = useState([])
  const [carrito, setCarrito] = useState([])
  const [cargando, setCargando] = useState(true)

  const recargarProductos = async () => {
    try {
      const lista = await listarProductos()
      setProductos(lista)
    } catch (error) {
      console.error("Error cargando productos desde API:", error)
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    recargarProductos()
  }, [])

  // El carrito vive en la base de datos: se carga al iniciar sesión y se limpia al salir
  useEffect(() => {
    if (!usuario) {
      setCarrito([])
      return
    }
    listarCarrito()
      .then(setCarrito)
      .catch((error) => console.error("Error cargando carrito:", error))
  }, [usuario?.id])

  // CRUD de productos contra PostgreSQL
  const crearNuevoProducto = async (datos) => {
    const creado = await apiCrearProducto(datos)
    setProductos((actual) => [...actual, creado])
    return creado
  }

  const guardarEdicionProducto = async (codigo, cambios) => {
    const actualizado = await apiEditarProducto(codigo, cambios)
    setProductos((actual) =>
      actual.map((p) => (String(p["Código"]) === String(codigo) ? actualizado : p))
    )
    return actualizado
  }

  const actualizarProducto = async (codigo, nuevoStock) => {
    const actual = productos.find((p) => String(p["Código"]) === String(codigo))
    if (!actual) return
    return guardarEdicionProducto(codigo, { ...actual, Stock: String(nuevoStock) })
  }

  const borrarProductoInventario = async (codigo) => {
    await eliminarProductoApi(codigo)
    setProductos((actual) => actual.filter((p) => String(p["Código"]) !== String(codigo)))
  }

  const reiniciar = () => recargarProductos()

  // Carrito contra PostgreSQL. Cada función devuelve { ok, mensaje }
  const agregarProducto = async (codigo, cantidad = 1, metodoEnvio = "") => {
    try {
      setCarrito(await agregarAlCarrito(codigo, Number(cantidad), metodoEnvio))
      return { ok: true, mensaje: "" }
    } catch (error) {
      return { ok: false, mensaje: mensajeDeError(error) }
    }
  }

  const restarProducto = async (codigo, cantidad = 1) => {
    const item = carrito.find((i) => String(i.codigo) === String(codigo))
    if (!item) return { ok: false, mensaje: "El producto no está en el carrito" }
    try {
      setCarrito(await cambiarCantidadCarrito(codigo, Math.max(0, item.cantidad - cantidad)))
      return { ok: true, mensaje: "" }
    } catch (error) {
      return { ok: false, mensaje: mensajeDeError(error) }
    }
  }

  const eliminarProducto = async (codigo) => {
    try {
      setCarrito(await quitarDelCarrito(codigo))
      return { ok: true, mensaje: "" }
    } catch (error) {
      return { ok: false, mensaje: mensajeDeError(error) }
    }
  }

  // Cambia a "retiro en tienda" todos los ítems que estaban con despacho
  const pasarTodoARetiro = async () => {
    try {
      let ultimo = carrito
      for (const item of carrito) {
        if (item.envio === "despacho") {
          ultimo = await cambiarEnvioCarrito(item.codigo, "retiro")
        }
      }
      setCarrito(ultimo)
      return { ok: true, mensaje: "" }
    } catch (error) {
      return { ok: false, mensaje: mensajeDeError(error) }
    }
  }

  // El backend valida stock y cobertura, descuenta el stock, guarda la compra y vacía el carrito.
  // datos: { direccion, comuna }
  const finalizarCompra = async (datos = {}) => {
    try {
      const compra = await finalizarCompraApi(datos)
      setCarrito([])
      await recargarProductos()
      return { ok: true, mensaje: "Compra realizada", compra }
    } catch (error) {
      return { ok: false, mensaje: mensajeDeError(error) }
    }
  }

  const subtotal = carrito.reduce((suma, item) => suma + item.precio * item.cantidad, 0)
  const costoEnvio = calcularCostoEnvio(carrito)
  const totalConIva = calcularTotal(subtotal).total + costoEnvio

  const valor = {
    productos,
    cargando,
    recargarProductos,
    crearNuevoProducto,
    guardarEdicionProducto,
    borrarProductoInventario,
    reiniciar,
    actualizarProducto,
    carrito,
    subtotal,
    costoEnvio,
    totalConIva,
    agregarProducto,
    restarProducto,
    eliminarProducto,
    pasarTodoARetiro,
    finalizarCompra,
  }

  return (
    <InventarioContext.Provider value={valor}>
      {props.children}
    </InventarioContext.Provider>
  )
}

export function useInventario() {
  return useContext(InventarioContext)
}