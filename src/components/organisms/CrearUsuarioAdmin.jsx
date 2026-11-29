import { useState } from "react"
import { Link } from "react-router-dom"
import InputMoIndex from "../molecules/InputMoIndex"
import Selector from "../atoms/Selector"
import Button from "../atoms/Button"
import {
  ValidarNombre, ValidarTelefono, ValidarCorreo, ValidarContrasenia, ValidarCorreoAdmin, DOMINIO_ADMIN,
} from "../../Service/ValidacionesFormLogin/Validaciones"
import { crearUsuario } from "../../api/usuariosApi"
import { mensajeDeError } from "../../api/axiosClient"
import "../../Styles/CamposError.css"
import "../../Styles/Login.css"

const ROLES = [
  { id: 4, nombre: "Cliente registrado" },
  { id: 3, nombre: "Contratista" },
  { id: 2, nombre: "Vendedor" },
  { id: 1, nombre: "Administrador" },
]

// POST administrativo: el administrador crea usuarios con el rol que elija.
// El backend vuelve a validar todo (rol de quien llama y correo @maestros.cl para administradores).
const CrearUsuarioAdmin = () => {
  const [form, setForm] = useState({ nombre: "", telefono: "", email: "", password: "", rol_id: 4 })
  const [errores, setErrores] = useState({})
  const [enviando, setEnviando] = useState(false)
  const [exito, setExito] = useState("")
  const [errorServidor, setErrorServidor] = useState("")

  const cambiar = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }))

  const validar = () => {
    const e = {}
    const rNombre = ValidarNombre(form.nombre)
    if (!rNombre.valido) e.nombre = rNombre.mensaje
    else if (form.nombre.trim().length < 3) e.nombre = "El nombre debe tener al menos 3 caracteres"

    if (form.telefono.trim() !== "") {
      const rTel = ValidarTelefono(form.telefono.trim())
      if (!rTel.valido) e.telefono = rTel.mensaje
    }

    const rCorreo = ValidarCorreo(form.email)
    if (!rCorreo.valido) e.email = rCorreo.mensaje
    else if (Number(form.rol_id) === 1) {
      const rAdmin = ValidarCorreoAdmin(form.email)
      if (!rAdmin.valido) e.email = rAdmin.mensaje
    }

    const rPass = ValidarContrasenia(form.password)
    if (!rPass.valido) e.password = rPass.mensaje

    return e
  }

  const enviar = async () => {
    setExito("")
    setErrorServidor("")
    const e = validar()
    setErrores(e)
    if (Object.keys(e).length > 0) return

    setEnviando(true)
    try {
      const creado = await crearUsuario({
        nombre: form.nombre.trim(),
        email: form.email.trim().toLowerCase(),
        telefono: form.telefono.trim() || undefined,
        password: form.password,
        rol_id: Number(form.rol_id),
      })
      setExito(`Usuario ${creado.email} creado como ${creado.rol}.`)
      setForm({ nombre: "", telefono: "", email: "", password: "", rol_id: 4 })
    } catch (err) {
      setErrorServidor(mensajeDeError(err))
    } finally {
      setEnviando(false)
    }
  }

  const Error = ({ campo }) => (errores[campo] ? <p className="MensajeError">{errores[campo]}</p> : null)

  return (
    <section>
      <h1 className="text-marca mb-4">Crear usuario</h1>

      <InputMoIndex id="nombre" label="Nombre" value={form.nombre}
        onChange={(e) => cambiar("nombre", e.target.value)} placeholder="Nombre completo"
        className={errores.nombre ? "CampoError" : ""} />
      <Error campo="nombre" />

      <InputMoIndex id="telefono" label="Teléfono (opcional)" value={form.telefono}
        onChange={(e) => cambiar("telefono", e.target.value)} placeholder="Solo dígitos"
        className={errores.telefono ? "CampoError" : ""} />
      <Error campo="telefono" />

      <InputMoIndex id="email" label="Correo" value={form.email}
        onChange={(e) => cambiar("email", e.target.value)} placeholder="correo@ejemplo.cl"
        className={errores.email ? "CampoError" : ""} />
      <Error campo="email" />

      <InputMoIndex id="password" label="Contraseña" type="password" value={form.password}
        onChange={(e) => cambiar("password", e.target.value)} placeholder="Mínimo 6 caracteres"
        className={errores.password ? "CampoError" : ""} />
      <Error campo="password" />

      <div className="mb-3">
        <label htmlFor="rol">Rol</label>
        <Selector id="rol" value={form.rol_id} onChange={(e) => cambiar("rol_id", e.target.value)} className="form-select">
          {ROLES.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
        </Selector>
        {Number(form.rol_id) === 1 && (
          <small>Los administradores deben usar un correo {DOMINIO_ADMIN}.</small>
        )}
      </div>

      {errorServidor && <p className="MensajeError">{errorServidor}</p>}
      {exito && <p className="alert alert-success">{exito}</p>}

      <div className="d-flex flex-wrap gap-2">
        <Button onClick={enviando ? undefined : enviar}>{enviando ? "Creando..." : "Crear usuario"}</Button>
        <Link to="/administrador" className="btn btn-outline-marca fw-bold px-4 py-2">Volver al panel</Link>
      </div>
    </section>
  )
}

export default CrearUsuarioAdmin
