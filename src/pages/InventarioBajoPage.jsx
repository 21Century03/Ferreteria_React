import { useEffect, useState } from "react"
import { NavLink } from "react-router-dom"
import Plantilla from "../components/templates/PlantillaPublica"
import { productosCriticos } from "../api/reportesApi"
import { mensajeDeError } from "../api/axiosClient"
import "../Styles/ManejoStockPage.css"

function StockBajoPage() {
  const [lista, setLista] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState("")

  const cargar = async () => {
    setCargando(true)
    setError("")
    try {
      setLista(await productosCriticos())
    } catch (e) {
      setError(mensajeDeError(e))
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
  }, [])

  return (
    <Plantilla>
    <main>

      <h1 className="text-marca mb-4">Productos con bajo stock</h1>

      {error !== "" && <p className="alert alert-danger">{error}</p>}
      {cargando && <p>Consultando el stock...</p>}

      {!cargando && !error && lista.length === 0 && (
        <p className="alert alert-success">Todo en orden.</p>
      )}

      {!cargando && lista.length > 0 && (
        <ul className="list-group">
          {lista.map((producto) => (
            <li
              key={producto.codigo}
              className="list-group-item bg-dark text-white d-flex flex-wrap justify-content-between align-items-center gap-2"
            >
              <span>{producto.nombre} <small>({producto.codigo})</small></span>
              <span className="badge rounded-pill text-bg-danger">
                Quedan {producto.stock} (mínimo {producto.stock_minimo})
              </span>
            </li>
          ))}
        </ul>
      )}

      <section className="d-flex flex-wrap gap-3 mt-4">
        <button type="button" className="btn btn-outline-light" onClick={cargar}>
          Actualizar
        </button>
        <NavLink to="/admin" className="btn btn-marca fw-bold px-4 py-2">
          Administrar stock
        </NavLink>
      </section>

    </main></Plantilla>

  )
}

export default StockBajoPage