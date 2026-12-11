import { useEffect, useState } from "react"
import { Link, useParams } from "react-router-dom"
import Plantilla from "../components/templates/PlantillaPublica"
import FilaCompra from "../components/molecules/FilaCompra"
import { listarComprasDeUsuario } from "../api/comprasApi"
import { mensajeDeError } from "../api/axiosClient"

function HistorialUsuarioPage() {
  const { id } = useParams()
  const [compras, setCompras] = useState(null)
  const [error, setError] = useState("")

  useEffect(() => {
    setCompras(null)
    setError("")
    listarComprasDeUsuario(id)
      .then(setCompras)
      .catch((e) => setError(mensajeDeError(e)))
  }, [id])

  return (
    <Plantilla>
      <section className="text-start my-4">
        <h1 className="text-marca mb-1">Historial de compras</h1>
        {compras && compras.length > 0 && (
          <p className="mb-3">Cliente: {compras[0].cliente} ({compras[0].email})</p>
        )}

        {error !== "" && <p className="text-warning">{error}</p>}
        {!error && compras === null && <p>Cargando historial...</p>}
        {compras && compras.length === 0 && <p>Este usuario aún no tiene compras.</p>}

        {compras && compras.length > 0 && (
          <ul className="list-group">
            {compras.map((compra) => (
              <FilaCompra
                key={compra.id}
                id={compra.id}
                fecha={compra.fecha}
                items={compra.items}
                subtotal={compra.subtotal}
                envio={compra.envio}
                total={compra.total}
                estado={compra.estado}
                pago_pendiente={compra.pago_pendiente}
                metodo_envio={compra.metodo_envio}
                direccion={compra.direccion}
                comuna={compra.comuna}
              />
            ))}
          </ul>
        )}

        <Link to="/administrador/reportes" className="btn btn-outline-marca fw-bold mt-3">Volver a reportes</Link>
      </section>
    </Plantilla>
  )
}

export default HistorialUsuarioPage