import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import Plantilla from "../components/templates/PlantillaPublica"
import { obtenerCompra } from "../api/comprasApi"
import { mensajeDeError } from "../api/axiosClient"
import {
  ETIQUETA_ESTADO, pasosSeguimiento, textoPago, textoEntrega,
} from "../Service/EstadosCompra"

function ComprobantePage() {
  const { id } = useParams()
  const [compra, setCompra] = useState(null)
  const [error, setError] = useState("")

  useEffect(() => {
    setCompra(null)
    setError("")
    obtenerCompra(id)
      .then(setCompra)
      .catch((e) => setError(mensajeDeError(e)))
  }, [id])

  if (error) {
    return (
      <Plantilla>
        <section className="text-center my-5">
          <p className="text-warning">{error}</p>
          <Link to="/usuario" className="btn btn-marca fw-bold">Volver a mi cuenta</Link>
        </section>
      </Plantilla>
    )
  }

  if (!compra) {
    return <Plantilla><p className="text-center my-5">Cargando comprobante...</p></Plantilla>
  }

  const pasos = pasosSeguimiento(compra.metodo_envio)
  const cancelada = compra.estado === "cancelado"
  const indiceActual = pasos.indexOf(compra.estado)

  return (
    <Plantilla>
      <section className="text-start my-4">
        <h1 className="text-marca">Comprobante N° {compra.id}</h1>
        <p className="mb-1">Fecha: {compra.fecha}</p>
        <p className="mb-1">Cliente: {compra.cliente} ({compra.email})</p>
        <p className="mb-1">Entrega: {textoEntrega(compra)}</p>
        <p className="mb-3">Pago: <strong>{textoPago(compra)}</strong></p>

        <h2 className="h4">Seguimiento del pedido</h2>
        {cancelada ? (
          <p className="text-warning fw-bold">Pedido cancelado</p>
        ) : (
          <ol className="list-group list-group-horizontal-md mb-4">
            {pasos.map((paso, i) => (
              <li
                key={paso}
                className={`list-group-item flex-fill text-center ${i <= indiceActual ? "fw-bold text-marca" : "text-muted"}`}
              >
                {i <= indiceActual ? "✓ " : ""}{ETIQUETA_ESTADO[paso]}
              </li>
            ))}
          </ol>
        )}

        <h2 className="h4">Detalle</h2>
        {compra.items.map((item) => (
          <p key={item.codigo} className="mb-1">
            {item.nombre} x {item.cantidad} — ${item.precio * item.cantidad}
          </p>
        ))}

        <hr />
        <p className="mb-1">Subtotal: ${compra.subtotal}</p>
        <p className="mb-1">IVA (19%): ${compra.iva}</p>
        {compra.envio > 0 && <p className="mb-1">Envío a domicilio: ${compra.envio}</p>}
        <h3 className="text-marca">Total: ${compra.total}</h3>

        <section className="d-flex gap-2 mt-4">
          <button type="button" className="btn btn-outline-marca fw-bold" onClick={() => window.print()}>
            Imprimir
          </button>
          <Link to="/usuario" className="btn btn-marca fw-bold">Mis compras</Link>
        </section>
      </section>
    </Plantilla>
  )
}

export default ComprobantePage