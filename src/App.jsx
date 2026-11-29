import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import Catalogo from "./pages/CatalagoPag"
import Inicio from "./pages/InicioPage"
import DetalleProducto from "./pages/ProductoDetallePag"
import LoginPage from "./pages/LoginPage"
import { InventarioProvider } from "./data/CopiaInventario"
import ManejoStockPage from "./pages/ManejoStockPage"
import InventarioBajoPage from "./pages/InventarioBajoPage"
import AdministradorPage from "./pages/AdministradorPage"
import CarritoPage from "./pages/carritoPage"
import UsuarioPage from "./pages/UsuarioPage"
import { UsuarioProvider } from "./data/UsuarioContext"
import CrearUsuarioPage from "./pages/CrearUsuarioPage"
import CrearUsuarioAdminPage from "./pages/CrearUsuarioAdminPage"
import RutaProtegida from "./components/templates/RutaProtegida"

function App() {
  return (
    <section>
      <BrowserRouter>
      <UsuarioProvider>
      <InventarioProvider>
      <Routes>
      
        <Route path="/" element={<Inicio/>} />
        <Route path="/catalogo" element = {<Catalogo/>}/>
        <Route path="/catalogo/:codigo" element={<DetalleProducto />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/Carrito" element={<CarritoPage/>} />
        <Route path="/CrearUsuario" element={<CrearUsuarioPage/>} />

        <Route path="/usuario" element={<RutaProtegida><UsuarioPage/></RutaProtegida>} />

        {/* Solo administradores */}
        <Route path="/admin" element={<RutaProtegida soloAdmin><ManejoStockPage /></RutaProtegida>} />
        <Route path="/admin2" element={<RutaProtegida soloAdmin><InventarioBajoPage /></RutaProtegida>} />
        <Route path="/administrador" element={<RutaProtegida soloAdmin><AdministradorPage/></RutaProtegida>} />
        <Route path="/administrador/usuarios/nuevo" element={<RutaProtegida soloAdmin><CrearUsuarioAdminPage/></RutaProtegida>} />

        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
      </InventarioProvider>
      </UsuarioProvider>
    </BrowserRouter>
    </section>
  )
}

export default App