import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import Plantilla from "../components/templates/PlantillaPublica"
import {
  masVendidos, comprasPorCliente, ventasPorPeriodo, productosCriticos,
} from "../api/reportesApi"
import { mensajeDeError } from "../api/axiosClient"

const hoy = new Date().toISOString().slice(0, 10)
const inicioAnio = `${hoy.slice(0, 4)}-01-01`
const pesos = (n) => `$${Math.round(n).toLocaleString("es-CL")}`

function ReportesPage() {
  const [vendidos, setVendidos] = useState([])
  const [clientes, setClientes] = useState([])
  const [criticos, setCriticos] = useState([])
  const [ventas, setVentas] = useState([])
  const [desde, setDesde] = useState(inicioAnio)
  const [hasta, setHasta] = useState(hoy)
  const [agrupar, setAgrupar] = useState("month")
  const [error, setError] = useState("")

  useEffect(() => {
    Promise.all([masVendidos(10), comprasPorCliente(), productosCriticos()])
      .then(([v, c, k]) => {
        setVendidos(v)
        setClientes(c)
        setCriticos(k)
      })
      .catch((e) => setError(mensajeDeError(e)))
  }, [])

  useEffect(() => {
    if (!desde || !hasta) return
    setError("")
    ventasPorPeriodo(desde, hasta, agrupar)
      .then(setVentas)
      .catch((e) => setError(mensajeDeError(e)))
  }, [desde, hasta, agrupar])

  const totalVentas = ventas.reduce((suma, fila) => suma + fila.total, 0)
  const etiquetaPeriodo = (periodo) => periodo.slice(0, agrupar === "month" ? 7 : 10)

  return (
    <Plantilla>
      <section className="text-start my-4">
        <h1 className="text-marca mb-3">Reportes</h1>
        {error !== "" && <p className="text-warning">{error}</p>}

        <h2 className="h4 mt-4">Ventas por período</h2>
        <section className="d-flex flex-wrap gap-2 align-items-center mb-3">
          <label htmlFor="desde">Desde</label>
          <input id="desde" type="date" className="form-control w-auto" value={desde} onChange={(e) => setDesde(e.target.value)} />
          <label htmlFor="hasta">Hasta</label>
          <input id="hasta" type="date" className="form-control w-auto" value={hasta} onChange={(e) => setHasta(e.target.value)} />
          <select className="form-select w-auto" value={agrupar} onChange={(e) => setAgrupar(e.target.value)}>
            <option value="month">Por mes</option>
            <option value="day">Por día</option>
          </select>
        </section>
        {ventas.length === 0 ? (
          <p>No hay ventas en ese período.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-dark table-striped">
              <thead>
                <tr><th>Período</th><th>Compras</th><th>Total vendido</th></tr>
              </thead>
              <tbody>
                {ventas.map((fila) => (
                  <tr key={fila.periodo}>
                    <td>{etiquetaPeriodo(fila.periodo)}</td>
                    <td>{fila.compras}</td>
                    <td>{pesos(fila.total)}</td>
                  </tr>
                ))}
                <tr>
                  <td colSpan={2}><strong>Total del período</strong></td>
                  <td><strong>{pesos(totalVentas)}</strong></td>
                </tr>
              </tbody>
            </table>
          </div>
        )}

        <h2 className="h4 mt-4">Productos más vendidos</h2>
        {vendidos.length === 0 ? (
          <p>Aún no hay ventas.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-dark table-striped">
              <thead>
                <tr><th>Código</th><th>Producto</th><th>Unidades</th><th>Monto</th></tr>
              </thead>
              <tbody>
                {vendidos.map((fila) => (
                  <tr key={fila.codigo}>
                    <td>{fila.codigo}</td>
                    <td>{fila.nombre}</td>
                    <td>{fila.unidades}</td>
                    <td>{pesos(fila.monto)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <h2 className="h4 mt-4">Compras por cliente</h2>
        {clientes.length === 0 ? (
          <p>Aún no hay compras.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-dark table-striped">
              <thead>
                <tr><th>Cliente</th><th>Correo</th><th>Compras</th><th>Total</th><th></th></tr>
              </thead>
              <tbody>
                {clientes.map((fila) => (
                  <tr key={fila.id}>
                    <td>{fila.nombre}</td>
                    <td>{fila.email}</td>
                    <td>{fila.compras}</td>
                    <td>{pesos(fila.total)}</td>
                    <td>
                      <Link to={`/administrador/usuarios/${fila.id}/compras`} className="btn btn-sm btn-marca fw-bold">
                        Ver compras
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <h2 className="h4 mt-4">Stock crítico</h2>
        {criticos.length === 0 ? (
          <p>Ningún producto está en o bajo su stock mínimo.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-dark table-striped">
              <thead>
                <tr><th>Código</th><th>Producto</th><th>Categoría</th><th>Stock</th><th>Mínimo</th></tr>
              </thead>
              <tbody>
                {criticos.map((p) => (
                  <tr key={p.codigo}>
                    <td>{p.codigo}</td>
                    <td>{p.nombre}</td>
                    <td>{p.categoria}</td>
                    <td className="text-warning fw-bold">{p.stock}</td>
                    <td>{p.stock_minimo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Link to="/administrador" className="btn btn-outline-marca fw-bold mt-3">Volver al panel</Link>
      </section>
    </Plantilla>
  )
}

export default ReportesPage