import { createContext, useContext, useEffect, useState } from "react"
import { hayStockSuficiente, total as calcularTotal, calcularCostoEnvio } from "../Service/Funciones"
import { productos as productosIniciales } from "./productos"
import {
  listarProductos,
  crearProducto as apiCrearProducto,
  editarProducto as apiEditarProducto,
  eliminarProductoApi,
} from "../api/productosApi"

const InventarioContext = createContext(null)

function cargarCarrito() {
  try {
    const guardado = localStorage.getItem("carrito")
    return guardado ? JSON.parse(guardado) : []
  } catch {
    return []
  }
}

export function InventarioProvider(props) {
  const [productos, setProductos] = useState(productosIniciales)
  const [carrito, setCarrito] = useState(cargarCarrito)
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

  useEffect(() => {
    localStorage.setItem("carrito", JSON.stringify(carrito))
  }, [carrito])

  // CRUD contra PostgreSQL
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

  const comprar = async (codigo, cantidad) => {
    const actual = productos.find((p) => String(p["Código"]) === String(codigo))
    if (!actual) return
    const nuevoStock = Math.max(0, Number(actual["Stock"]) - Number(cantidad))
    await actualizarProducto(codigo, nuevoStock)
  }

  const reiniciar = () => recargarProductos()

  const agregarProducto = (codigo, cantidad = 1, metodoEnvio = "") => {
    const cant = Number(cantidad)
    const producto = productos.find((p) => String(p["Código"]) === String(codigo))

    if (!producto) return { ok: false, mensaje: "Producto no encontrado" }

    const enCarrito = carrito.find((item) => String(item.codigo) === String(codigo))
    const yaAgregado = enCarrito ? enCarrito.cantidad : 0

    if (!hayStockSuficiente(producto, yaAgregado + cant)) {
      return { ok: false, mensaje: "Cantidad no válida o sin stock suficiente" }
    }

    setCarrito((actual) => {
      const existe = actual.some((item) => String(item.codigo) === String(codigo))
      if (existe) {
        return actual.map((item) =>
          String(item.codigo) === String(codigo)
            ? { ...item, cantidad: item.cantidad + cant, envio: metodoEnvio !== "" ? metodoEnvio : item.envio }
            : item
        )
      }
      return [
        ...actual,
        {
          codigo: producto["Código"],
          nombre: producto["Nombre del producto"],
          precio: Number(producto["P. Venta (CLP)"]),
          cantidad: cant,
          envio: metodoEnvio,
        },
      ]
    })

    return { ok: true, mensaje: "" }
  }

  const restarProducto = (codigo, cantidad = 1) => {
    setCarrito((actual) =>
      actual
        .map((item) =>
          String(item.codigo) === String(codigo)
            ? { ...item, cantidad: item.cantidad - cantidad }
            : item
        )
        .filter((item) => item.cantidad > 0)
    )
  }

  const eliminarProducto = (codigo) => {
    setCarrito((actual) => actual.filter((item) => String(item.codigo) !== String(codigo)))
  }

  const finalizarCompra = async () => {
    const sinStock = carrito.find((item) => {
      const p = productos.find((prod) => String(prod["Código"]) === String(item.codigo))
      return !p || !hayStockSuficiente(p, item.cantidad)
    })

    if (sinStock) {
      return { ok: false, mensaje: "No hay stock suficiente de " + sinStock.nombre }
    }

    for (const item of carrito) {
      await comprar(item.codigo, item.cantidad)
    }
    setCarrito([])
    return { ok: true, mensaje: "Compra realizada" }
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
    comprar,
    reiniciar,
    actualizarProducto,
    carrito,
    subtotal,
    totalConIva,
    agregarProducto,
    restarProducto,
    eliminarProducto,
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
