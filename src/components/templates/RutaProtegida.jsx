import { Link, Navigate, useLocation } from "react-router-dom"
import Plantilla from "./PlantillaPublica"
import { useUsuario } from "../../data/UsuarioContext"
import { esAdmin } from "../../Service/ServicioUsuarios"

function RutaProtegida({ children, soloAdmin = false, roles }) {
  const { usuario, cargando } = useUsuario()
  const ubicacion = useLocation()

  if (cargando) {
    return (
      <Plantilla>
        <p className="text-center my-5">Verificando sesión...</p>
      </Plantilla>
    )
  }

  if (!usuario) {
    return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />
  }

  if (soloAdmin && !esAdmin(usuario)) {
    return (
      <Plantilla>
        <section className="text-center my-5">
          <h1 className="text-marca">Acceso restringido</h1>
          <p>Esta sección es solo para administradores.</p>
          <Link to="/usuario" className="btn btn-marca fw-bold px-4 py-2">Volver a mi cuenta</Link>
        </section>
      </Plantilla>
    )
  }

  // roles: lista de roles permitidos, ej. roles={["Administrador", "Vendedor"]}
  if (roles && !roles.includes(usuario.rol)) {
    return (
      <Plantilla>
        <section className="text-center my-5">
          <h1 className="text-marca">Acceso restringido</h1>
          <p>No tienes permisos para ver esta sección.</p>
          <Link to="/usuario" className="btn btn-marca fw-bold px-4 py-2">Volver a mi cuenta</Link>
        </section>
      </Plantilla>
    )
  }

  return children
}

export default RutaProtegida