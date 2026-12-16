import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import Plantilla from "../components/templates/PlantillaPublica"
import { useInventario } from "../data/CopiaInventario"
import {
  listarCategorias, crearCategoria, renombrarCategoria, eliminarCategoria,
} from "../api/categoriasApi"
import { mensajeDeError } from "../api/axiosClient"

function FilaCategoria({ categoria, onGuardar, onEliminar }) {
  const [nombre, setNombre] = useState(categoria.nombre)

  useEffect(() => {
    setNombre(categoria.nombre)
  }, [categoria.nombre])

  const cambiado = nombre.trim() !== categoria.nombre

  return (
    <tr>
      <td style={{ minWidth: "220px" }}>
        <input
          type="text"
          className="form-control form-control-sm"
          value={nombre}
          maxLength={80}
          onChange={(e) => setNombre(e.target.value)}
          aria-label={`Nombre de la categoría ${categoria.nombre}`}
        />
      </td>
      <td>{categoria.productos}</td>
      <td>
        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-sm btn-marca fw-bold"
            disabled={!cambiado}
            onClick={() => onGuardar(categoria.id, nombre)}
          >
            Guardar
          </button>
          <button
            type="button"
            className="btn btn-sm btn-danger fw-bold"
            disabled={categoria.productos > 0}
            title={categoria.productos > 0 ? "Tiene productos: no se puede eliminar" : "Eliminar categoría"}
            onClick={() => onEliminar(categoria)}
          >
            Eliminar
          </button>
        </div>
      </td>
    </tr>
  )
}

function CategoriasPage() {
  const inventario = useInventario()
  const [categorias, setCategorias] = useState([])
  const [cargando, setCargando] = useState(true)
  const [nueva, setNueva] = useState("")
  const [mensaje, setMensaje] = useState({ ok: false, texto: "" })

  const cargar = async () => {
    try {
      setCategorias(await listarCategorias())
    } catch (error) {
      setMensaje({ ok: false, texto: mensajeDeError(error) })
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
  }, [])

  const crear = async (e) => {
    e.preventDefault()
    if (nueva.trim().length < 2) {
      setMensaje({ ok: false, texto: "El nombre debe tener al menos 2 caracteres" })
      return
    }
    try {
      await crearCategoria(nueva.trim())
      setNueva("")
      setMensaje({ ok: true, texto: "Categoría creada" })
      await cargar()
    } catch (error) {
      setMensaje({ ok: false, texto: mensajeDeError(error) })
    }
  }

  const guardar = async (id, nombre) => {
    try {
      await renombrarCategoria(id, nombre.trim())
      setMensaje({ ok: true, texto: "Categoría actualizada" })
      await cargar()
      await inventario.recargarProductos()
    } catch (error) {
      setMensaje({ ok: false, texto: mensajeDeError(error) })
    }
  }

  const eliminar = async (categoria) => {
    if (!window.confirm(`¿Eliminar la categoría "${categoria.nombre}"?`)) return
    try {
      await eliminarCategoria(categoria.id)
      setMensaje({ ok: true, texto: "Categoría eliminada" })
      await cargar()
    } catch (error) {
      setMensaje({ ok: false, texto: mensajeDeError(error) })
    }
  }

  return (
    <Plantilla>
      <section className="text-start my-4">
        <h1 className="text-marca mb-2">Categorías</h1>
        <p>
          Los productos solo pueden usar categorías que existan aquí. Si renombras una, se
          actualizan todos sus productos. Solo se pueden eliminar las que no tienen productos.
        </p>

        <form onSubmit={crear} className="d-flex flex-wrap gap-2 mb-3">
          <input
            type="text"
            className="form-control w-auto"
            style={{ minWidth: "260px" }}
            placeholder="Nombre de la nueva categoría"
            value={nueva}
            maxLength={80}
            onChange={(e) => setNueva(e.target.value)}
            aria-label="Nombre de la nueva categoría"
          />
          <button type="submit" className="btn btn-marca fw-bold">Crear categoría</button>
        </form>

        {mensaje.texto !== "" && (
          <p className={mensaje.ok ? "text-success fw-bold" : "text-warning"} role="status">
            {mensaje.texto}
          </p>
        )}
        {cargando && <p>Cargando categorías...</p>}

        {!cargando && categorias.length > 0 && (
          <div className="table-responsive">
            <table className="table table-dark table-striped align-middle">
              <thead>
                <tr><th>Nombre</th><th>Productos</th><th>Acciones</th></tr>
              </thead>
              <tbody>
                {categorias.map((c) => (
                  <FilaCategoria key={c.id} categoria={c} onGuardar={guardar} onEliminar={eliminar} />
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

export default CategoriasPage