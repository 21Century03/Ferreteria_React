import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useInventario } from "../../data/CopiaInventario"
import { useUsuario } from "../../data/UsuarioContext"
import { ImgProductos } from "../../data/ImgProductos"
import { obtenerCobertura } from "../../api/comprasApi"
import ButtonIndexForm from "../atoms/Button"
import ItemCarrito from "../molecules/ItemCarrito"

function CarritoPanel() {
  const {
    carrito, subtotal, costoEnvio, totalConIva,
    agregarProducto, restarProducto, eliminarProducto, pasarTodoARetiro, finalizarCompra,
  } = useInventario()
  const [mensaje, setMensaje] = useState("")
  const [procesando, setProcesando] = useState(false)
  const [direccion, setDireccion] = useState("")
  const [comuna, setComuna] = useState("")
  const [comunas, setComunas] = useState([])
  const sesion = useUsuario()

  // Comunas con despacho (las define el backend)
  useEffect(() => {
    if (!sesion.usuario) return
    obtenerCobertura()
      .then((datos) => setComunas(datos.comunas))
      .catch((error) => console.error("Error cargando cobertura:", error))
  }, [sesion.usuario?.id])

  const hayDespacho = carrito.some((item) => item.envio === "despacho")
  const sinCobertura = hayDespacho && comuna === "__otra"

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

  const manejarARetiro = async () => {
    const resultado = await pasarTodoARetiro()
    setComuna("")
    setMensaje(resultado.ok ? "Tu pedido quedó con retiro en tienda" : resultado.mensaje)
  }

  const manejarFinalizar = async () => {
    if (procesando) return

    if (hayDespacho) {
      if (direccion.trim().length < 5) {
        setMensaje("Ingresa tu dirección de despacho")
        return
      }
      if (comuna === "") {
        setMensaje("Selecciona tu comuna")
        return
      }
      if (sinCobertura) {
        setMensaje("No tenemos despacho a tu comuna. Cambia tu pedido a retiro en tienda.")
        return
      }
    }

    setProcesando(true)
    const resultado = await finalizarCompra({ direccion: direccion.trim(), comuna })
    if (resultado.ok) {
      await sesion.recargarCompras()
      setDireccion("")
      setComuna("")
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

      {hayDespacho && (
        <section className="bg-black text-white rounded-3 p-4 mt-4">
          <h3 className="text-marca mb-3">Datos de despacho</h3>
          <input
            className="form-control mb-2"
            type="text"
            placeholder="Dirección (calle y número)"
            value={direccion}
            onChange={(e) => { setDireccion(e.target.value); setMensaje("") }}
          />
          <select
            className="form-select"
            value={comuna}
            onChange={(e) => { setComuna(e.target.value); setMensaje("") }}
          >
            <option value="">Selecciona tu comuna</option>
            {comunas.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
            <option value="__otra">Otra comuna / fuera de la región</option>
          </select>

          {sinCobertura && (
            <section className="mt-3">
              <p className="text-warning mb-2">
                No tenemos despacho a tu comuna. Puedes retirar tu pedido en la tienda.
              </p>
              <button type="button" className="btn btn-marca fw-bold" onClick={manejarARetiro}>
                Cambiar a retiro en tienda
              </button>
            </section>
          )}
        </section>
      )}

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