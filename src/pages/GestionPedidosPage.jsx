import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import Plantilla from "../components/templates/PlantillaPublica"
import { listarGestion, cambiarEstadoCompra } from "../api/comprasApi"
import { mensajeDeError } from "../api/axiosClient"
import {
  ETIQUETA_ESTADO, textoPago, textoEntrega, siguientesEstados,
} from "../Service/EstadosCompra"

function GestionPedidosPage() {
  const [pedidos, setPedidos] = useState([])
  const [filtro, setFiltro] = useState("")
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState("")

  const cargar = async (estado) => {
    setCargando(true)
    try {
      setPedidos(await listarGestion(estado || undefined))
      setMensaje("")
    } catch (error) {
      setMensaje(mensajeDeError(error))
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar(filtro)
  }, [filtro])

  const manejarCambio = async (pedido, nuevoEstado) => {
    if (nuevoEstado === "") return
    if (nuevoEstado === "cancelado" && !window.confirm(`¿Cancelar el pedido N° ${pedido.id}? Se devolverá el stock.`)) {
      return
    }
    try {
      const actualizado = await cambiarEstadoCompra(pedido.id, nuevoEstado)
      setPedidos((actual) => {
        const lista = actual.map((p) => (p.id === actualizado.id ? actualizado : p))
        // Si hay filtro activo y el pedido ya no coincide, sale de la lista
        return filtro ? lista.filter((p) => p.estado === filtro) : lista
      })
      setMensaje(`Pedido N° ${pedido.id}: ${ETIQUETA_ESTADO[actualizado.estado]}`)
    } catch (error) {
      setMensaje(mensajeDeError(error))
    }
  }

  return (
    <Plantilla>
      <section className="text-start my-4">
        <h1 className="text-marca mb-3">Gestión de pedidos</h1>

        <section className="d-flex flex-wrap gap-2 align-items-center mb-3">
          <label htmlFor="filtro-estado" className="fw-bold">Filtrar por estado:</label>
          <select
            id="filtro-estado"
            className="form-select w-auto"
            value={filtro}
            onChange={(e) => setFiltro(e.target.value)}
          >
            <option value="">Todos</option>
            {Object.entries(ETIQUETA_ESTADO).map(([valor, texto]) => (
              <option key={valor} value={valor}>{texto}</option>
            ))}
          </select>
        </section>

        {mensaje !== "" && <p className="text-warning">{mensaje}</p>}
        {cargando && <p>Cargando pedidos...</p>}
        {!cargando && pedidos.length === 0 && <p>No hay pedidos para mostrar.</p>}

        {!cargando && pedidos.length > 0 && (
          <div className="table-responsive">
            <table className="table table-dark table-striped align-middle">
              <thead>
                <tr>
                  <th>N°</th>
                  <th>Fecha</th>
                  <th>Cliente</th>
                  <th>Entrega</th>
                  <th>Pago</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th>Cambiar a</th>
                </tr>
              </thead>
              <tbody>
                {pedidos.map((pedido) => {
                  const opciones = siguientesEstados(pedido)
                  return (
                    <tr key={pedido.id}>
                      <td><Link to={`/compra/${pedido.id}`}>{pedido.id}</Link></td>
                      <td>{pedido.fecha}</td>
                      <td>{pedido.cliente}<br /><small>{pedido.email}</small></td>
                      <td>{textoEntrega(pedido)}</td>
                      <td>{textoPago(pedido)}</td>
                      <td>${pedido.total}</td>
                      <td><strong>{ETIQUETA_ESTADO[pedido.estado]}</strong></td>
                      <td>
                        {opciones.length === 0 ? (
                          <span className="text-muted">—</span>
                        ) : (
                          <select
                            className="form-select form-select-sm"
                            value=""
                            onChange={(e) => manejarCambio(pedido, e.target.value)}
                          >
                            <option value="">Cambiar a...</option>
                            {opciones.map((estado) => (
                              <option key={estado} value={estado}>{ETIQUETA_ESTADO[estado]}</option>
                            ))}
                          </select>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </Plantilla>
  )
}

export default GestionPedidosPage