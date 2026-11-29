import { describe, it, expect, vi } from "vitest"
import { render, screen } from "@testing-library/react"
import { MemoryRouter, Routes, Route } from "react-router-dom"
import RutaProtegida from "./RutaProtegida"
import { esAdmin } from "../../Service/ServicioUsuarios"
import { ValidarCorreoAdmin } from "../../Service/ValidacionesFormLogin/Validaciones"

let sesion = { usuario: null, cargando: false }
vi.mock("../../data/UsuarioContext", () => ({ useUsuario: () => sesion }))

function montar(soloAdmin) {
  return render(
    <MemoryRouter initialEntries={["/administrador"]}>
      <Routes>
        <Route path="/login" element={<p>PAGINA LOGIN</p>} />
        <Route
          path="/administrador"
          element={<RutaProtegida soloAdmin={soloAdmin}><p>PANEL ADMIN</p></RutaProtegida>}
        />
      </Routes>
    </MemoryRouter>
  )
}

describe("RutaProtegida", () => {
  it("sin sesión redirige al login", () => {
    sesion = { usuario: null, cargando: false }
    montar(true)
    expect(screen.getByText("PAGINA LOGIN")).toBeTruthy()
  })

  it("un cliente no entra a una ruta de administrador", () => {
    sesion = { usuario: { id: 2, rol: "Cliente registrado" }, cargando: false }
    montar(true)
    expect(screen.getByText("Acceso restringido")).toBeTruthy()
    expect(screen.queryByText("PANEL ADMIN")).toBeNull()
  })

  it("un administrador sí entra", () => {
    sesion = { usuario: { id: 1, rol: "Administrador" }, cargando: false }
    montar(true)
    expect(screen.getByText("PANEL ADMIN")).toBeTruthy()
  })

  it("mientras valida el token no redirige", () => {
    sesion = { usuario: null, cargando: true }
    montar(true)
    expect(screen.queryByText("PAGINA LOGIN")).toBeNull()
  })
})

describe("reglas de administrador", () => {
  it("esAdmin reconoce el rol del backend", () => {
    expect(esAdmin({ rol: "Administrador" })).toBe(true)
    expect(esAdmin({ rol: "Vendedor" })).toBe(false)
    expect(esAdmin(null)).toBe(false)
  })
  it("el correo de administrador debe ser @maestros.cl", () => {
    expect(ValidarCorreoAdmin("jefe@maestros.cl").valido).toBe(true)
    expect(ValidarCorreoAdmin("jefe@gmail.com").valido).toBe(false)
  })
})
