import { useState } from "react"
import { Link } from "react-router-dom"
import { useInventario } from "../../data/CopiaInventario"
import { useUsuario } from "../../data/UsuarioContext"
import { ImgProductos } from "../../data/ImgProductos"
import ButtonIndexForm from "../atoms/Button"
import ItemCarrito from "../molecules/ItemCarrito"

function CarritoPanel() {
  const {
    carrito, subtotal, costoEnvio, totalConIva,
    agregarProducto, restarProducto, eliminarProducto, finalizarCompra,
  } = useInventario()
  const [mensaje, setMensaje] = useState("")
  const [procesando, setProcesando] = useState(false)
  const sesion = useUsuario()

  if (!sesion.usuario) {
    return (
      <section>
        <h2>Inicia sesión para ver tu carrito</h2>
        <Link to="/login" className="btn btn-marca fw-bold">Ir al login</Link>
      </section>
    )
  }

  if (carrito.length === 0 && mensaje === "") {
    return <h2>Tu carrito está vacío</h2>
  }

  const manejarMas = async (item) => {
    const resultado = await agregarProducto(item.codigo, 1)
    setMensaje(resultado.mensaje)
  }

  const manejarMenos = async (item) => {
    const resultado = await restarProducto(item.codigo)
    setMensaje(resultado.mensaje)
  }

  const manejarEliminar = async (item) => {
    const resultado = await eliminarProducto(item.codigo)
    setMensaje(resultado.mensaje)
  }

  const manejarFinalizar = async () => {
    if (procesando) return
    setProcesando(true)
    const resultado = await finalizarCompra()
    if (resultado.ok) {
      await sesion.recargarCompras()
      setMensaje("Compra realizada. La puedes ver en Mi cuenta > Mis compras")
    } else {
      setMensaje(resultado.mensaje)
    }
    setProcesando(false)
  }

  // Compra recién finalizada: el carrito quedó vacío pero se muestra el mensaje
  if (carrito.length === 0) {
    return <h2>{mensaje}</h2>
  }

  return (
    <section className="carrito">
      <h2 className="mb-4">Carrito de compras</h2>
      {carrito.map((item) => (
        <ItemCarrito
          key={item.codigo}
          nombre={item.nombre}
          precio={item.precio}
          cantidad={item.cantidad}
          envio={item.envio}
          imagen={ImgProductos[item.codigo]}
          onRestar={() => manejarMenos(item)}
          onSumar={() => manejarMas(item)}
          onEliminar={() => manejarEliminar(item)}
        />
      ))}
      <section className="bg-black text-white rounded-3 p-4 mt-4">
        <p className="mb-1">Subtotal: ${subtotal}</p>
        {costoEnvio > 0 && <p className="mb-1">Envío a domicilio: ${costoEnvio}</p>}
        <h3 className="text-marca mt-3 mb-3">Total con IVA: ${Math.round(totalConIva)}</h3>
        {mensaje !== "" && <p className="text-warning">{mensaje}</p>}
        <ButtonIndexForm onClick={manejarFinalizar} estaCorrecto={true}>
          {procesando ? "Procesando..." : "Finalizar compra"}
        </ButtonIndexForm>
      </section>
    </section>
  )
}

export default CarritoPanel