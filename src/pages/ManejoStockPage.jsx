import { useEffect, useState } from "react"
import { useInventario } from "../data/CopiaInventario"
import Plantilla from "../components/templates/PlantillaPublica"
import { NavLink } from "react-router-dom"
import { mensajeDeError } from "../api/axiosClient"
import { listarCategorias } from "../api/categoriasApi"
import "../Styles/ManejoStockPage.css"

const FORM_VACIO = {
  codigo: "",
  nombre: "",
  categoria: "",
  subcategoria: "",
  marca: "",
  unidad: "unidad",
  precio_compra: "",
  precio_venta: "",
  stock: "",
  stock_minimo: "",
  destacado: false,
}

function AdminPage() {
  const inventario = useInventario()
  const [form, setForm] = useState(FORM_VACIO)
  const [categorias, setCategorias] = useState([])
  const [editandoCodigo, setEditandoCodigo] = useState(null)
  const [mensaje, setMensaje] = useState("")
  const [error, setError] = useState("")
  const [guardando, setGuardando] = useState(false)

  useEffect(() => {
    listarCategorias()
      .then(setCategorias)
      .catch((err) => setError(mensajeDeError(err)))
  }, [])

  const manejarCambio = (e) => {
    const { name, value, type, checked } = e.target
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }))
  }

  const cargarParaEditar = (p) => {
    setError("")
    setMensaje("")
    setEditandoCodigo(p["Código"])
    setForm({
      codigo: p["Código"],
      nombre: p["Nombre del producto"],
      categoria: p["Categoría"],
      subcategoria: p["Subcategoría"] || "",
      marca: p["Marca"] || "",
      unidad: p["Unidad"] || "unidad",
      precio_compra: p["P. Compra (CLP)"],
      precio_venta: p["P. Venta (CLP)"],
      stock: p["Stock"],
      stock_minimo: p["Stock mínimo"],
      destacado: Boolean(p["Destacado"]),
    })
    window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const cancelarEdicion = () => {
    setEditandoCodigo(null)
    setForm(FORM_VACIO)
    setError("")
  }

  const manejarSubmit = async (e) => {
    e.preventDefault()
    setError("")
    setMensaje("")
    setGuardando(true)
    try {
      if (editandoCodigo) {
        await inventario.guardarEdicionProducto(editandoCodigo, form)
        setMensaje(`Producto ${editandoCodigo} actualizado correctamente.`)
      } else {
        await inventario.crearNuevoProducto(form)
        setMensaje(`Producto ${form.codigo} creado correctamente.`)
      }
      setEditandoCodigo(null)
      setForm(FORM_VACIO)
    } catch (err) {
      setError(mensajeDeError(err))
    } finally {
      setGuardando(false)
    }
  }

  const manejarEliminar = async (codigo, nombre) => {
    if (!window.confirm(`¿Eliminar definitivamente "${nombre}" (${codigo})?`)) return
    setError("")
    setMensaje("")
    try {
      await inventario.borrarProductoInventario(codigo)
      if (editandoCodigo === codigo) cancelarEdicion()
      setMensaje(`Producto ${codigo} eliminado.`)
    } catch (err) {
      setError(mensajeDeError(err))
    }
  }

  return (
    <Plantilla>
      <main className="container py-4">
        <h1 className="text-marca mb-4">Gestión de Productos</h1>

        <section className="card bg-dark text-light border-secondary p-4 mb-4">
          <h2 className="h5 text-marca mb-3">
            {editandoCodigo ? `Editando producto: ${editandoCodigo}` : "Agregar nuevo producto"}
          </h2>

          <form onSubmit={manejarSubmit} className="row g-3">
            <div className="col-md-3">
              <label className="form-label">Código *</label>
              <input
                name="codigo"
                className="form-control"
                value={form.codigo}
                onChange={manejarCambio}
                disabled={Boolean(editandoCodigo)}
                placeholder="Ej: HM-002"
                required
              />
            </div>
            <div className="col-md-5">
              <label className="form-label">Nombre del producto *</label>
              <input
                name="nombre"
                className="form-control"
                value={form.nombre}
                onChange={manejarCambio}
                required
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Categoría *</label>
              <select
                name="categoria"
                className="form-select"
                value={form.categoria}
                onChange={manejarCambio}
                required
              >
                <option value="">Selecciona una categoría</option>
                {categorias.map((c) => (
                  <option key={c.id} value={c.nombre}>{c.nombre}</option>
                ))}
              </select>
              <NavLink to="/administrador/categorias" className="small text-marca">
                Administrar categorías
              </NavLink>
            </div>

            <div className="col-md-4">
              <label className="form-label">Subcategoría</label>
              <input
                name="subcategoria"
                className="form-control"
                value={form.subcategoria}
                onChange={manejarCambio}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Marca</label>
              <input
                name="marca"
                className="form-control"
                value={form.marca}
                onChange={manejarCambio}
              />
            </div>
            <div className="col-md-4">
              <label className="form-label">Unidad</label>
              <input
                name="unidad"
                className="form-control"
                value={form.unidad}
                onChange={manejarCambio}
              />
            </div>

            <div className="col-md-3">
              <label className="form-label">P. Compra (CLP) *</label>
              <input
                type="number"
                min="0"
                name="precio_compra"
                className="form-control"
                value={form.precio_compra}
                onChange={manejarCambio}
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">P. Venta (CLP) *</label>
              <input
                type="number"
                min="1"
                name="precio_venta"
                className="form-control"
                value={form.precio_venta}
                onChange={manejarCambio}
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Stock *</label>
              <input
                type="number"
                min="0"
                name="stock"
                className="form-control"
                value={form.stock}
                onChange={manejarCambio}
                required
              />
            </div>
            <div className="col-md-3">
              <label className="form-label">Stock mínimo *</label>
              <input
                type="number"
                min="0"
                name="stock_minimo"
                className="form-control"
                value={form.stock_minimo}
                onChange={manejarCambio}
                required
              />
            </div>

            <div className="col-12">
              <div className="form-check">
                <input
                  type="checkbox"
                  id="destacado"
                  name="destacado"
                  className="form-check-input"
                  checked={form.destacado}
                  onChange={manejarCambio}
                />
                <label htmlFor="destacado" className="form-check-label">
                  Producto destacado (aparece en la página de inicio)
                </label>
              </div>
            </div>

            {error && <div className="col-12 alert alert-danger mb-0">{error}</div>}
            {mensaje && <div className="col-12 alert alert-success mb-0">{mensaje}</div>}

            <div className="col-12 d-flex gap-2">
              <button type="submit" className="btn btn-marca fw-bold px-4" disabled={guardando}>
                {guardando ? "Guardando..." : editandoCodigo ? "Guardar cambios" : "Crear producto"}
              </button>
              {editandoCodigo && (
                <button type="button" className="btn btn-secondary" onClick={cancelarEdicion}>
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="table-responsive">
          <table className="table table-dark table-striped table-hover align-middle tabla-admin">
            <thead>
              <tr>
                <th>Código</th>
                <th>Producto</th>
                <th>Categoría</th>
                <th>P. Venta</th>
                <th>Stock</th>
                <th>Mínimo</th>
                <th>Destacado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {inventario.productos.map((p) => (
                <tr key={p["Código"]}>
                  <td>{p["Código"]}</td>
                  <td>{p["Nombre del producto"]}</td>
                  <td>{p["Categoría"]}</td>
                  <td>${Number(p["P. Venta (CLP)"]).toLocaleString("es-CL")}</td>
                  <td>{p["Stock"]}</td>
                  <td>{p["Stock mínimo"]}</td>
                  <td>{p["Destacado"] ? "Sí" : "—"}</td>
                  <td className="d-flex gap-2">
                    <button
                      type="button"
                      className="btn btn-sm btn-warning fw-bold"
                      onClick={() => cargarParaEditar(p)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger fw-bold"
                      onClick={() => manejarEliminar(p["Código"], p["Nombre del producto"])}
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="d-flex flex-wrap gap-3 mt-4">
          <button
            type="button"
            className="btn btn-outline-light"
            onClick={() => inventario.recargarProductos()}
          >
            Recargar desde BD
          </button>
          <NavLink to="/admin2" className="btn btn-marca fw-bold px-4 py-2">
            Ir a revisar stock bajo
          </NavLink>
        </section>
      </main>
    </Plantilla>
  )
}

export default AdminPage