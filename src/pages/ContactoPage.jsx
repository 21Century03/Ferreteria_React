import { useState } from "react"
import Plantilla from "../components/templates/PlantillaPublica"
import MapaSerena from "../components/organisms/MapaSerena"
import { enviarMensaje } from "../api/contactoApi"
import { mensajeDeError } from "../api/axiosClient"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validar({ nombre, email, mensaje }) {
  const errores = {}
  if (nombre.trim().length < 3) errores.nombre = "El nombre debe tener al menos 3 caracteres"
  if (!EMAIL.test(email.trim())) errores.email = "Ingresa un correo electrónico válido"
  if (mensaje.trim().length < 10) errores.mensaje = "El mensaje debe tener al menos 10 caracteres"
  return errores
}

function ContactoPage() {
  const [datos, setDatos] = useState({ nombre: "", email: "", mensaje: "" })
  const [errores, setErrores] = useState({})
  const [enviando, setEnviando] = useState(false)
  const [respuesta, setRespuesta] = useState({ ok: false, texto: "" })

  const cambiar = (campo) => (e) => {
    setDatos({ ...datos, [campo]: e.target.value })
    setErrores({ ...errores, [campo]: undefined })
    setRespuesta({ ok: false, texto: "" })
  }

  const manejarEnvio = async (e) => {
    e.preventDefault()
    if (enviando) return
    const encontrados = validar(datos)
    setErrores(encontrados)
    if (Object.keys(encontrados).length > 0) return

    setEnviando(true)
    try {
      const resultado = await enviarMensaje({
        nombre: datos.nombre.trim(),
        email: datos.email.trim(),
        mensaje: datos.mensaje.trim(),
      })
      setRespuesta({ ok: true, texto: resultado.mensaje })
      setDatos({ nombre: "", email: "", mensaje: "" })
    } catch (error) {
      setRespuesta({ ok: false, texto: mensajeDeError(error) })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Plantilla>
      <section className="text-start my-4">
        <h1 className="text-marca mb-3">Contacto</h1>
        <p>¿Tienes una consulta o quieres cotizar? Escríbenos y te responderemos a la brevedad.</p>
        <p className="mb-4">Ubicación: La Serena, Región de Coquimbo.</p>

        <form onSubmit={manejarEnvio} noValidate className="bg-black text-white rounded-3 p-4">
          <div className="mb-3">
            <label htmlFor="contacto-nombre" className="form-label">Nombre</label>
            <input
              id="contacto-nombre"
              type="text"
              className="form-control"
              value={datos.nombre}
              onChange={cambiar("nombre")}
              maxLength={100}
            />
            {errores.nombre && <p className="text-warning mb-0 mt-1">{errores.nombre}</p>}
          </div>

          <div className="mb-3">
            <label htmlFor="contacto-email" className="form-label">Correo electrónico</label>
            <input
              id="contacto-email"
              type="email"
              className="form-control"
              value={datos.email}
              onChange={cambiar("email")}
              maxLength={150}
            />
            {errores.email && <p className="text-warning mb-0 mt-1">{errores.email}</p>}
          </div>

          <div className="mb-3">
            <label htmlFor="contacto-mensaje" className="form-label">Mensaje</label>
            <textarea
              id="contacto-mensaje"
              className="form-control"
              rows={5}
              value={datos.mensaje}
              onChange={cambiar("mensaje")}
              maxLength={1000}
            />
            {errores.mensaje && <p className="text-warning mb-0 mt-1">{errores.mensaje}</p>}
          </div>

          {respuesta.texto !== "" && (
            <p className={respuesta.ok ? "text-success fw-bold" : "text-warning"} role="status">
              {respuesta.texto}
            </p>
          )}

          <button type="submit" className="btn btn-marca fw-bold px-4 py-2" disabled={enviando}>
            {enviando ? "Enviando..." : "Enviar mensaje"}
          </button>
        </form>

        <section className="mt-4">
          <MapaSerena />
        </section>
      </section>
    </Plantilla>
  )
}

export default ContactoPage