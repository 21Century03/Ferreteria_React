import { Link } from "react-router-dom"
import Plantilla from "../components/templates/PlantillaPublica"
import MapaSerena from "../components/organisms/MapaSerena"

function NosotrosPage() {
  return (
    <Plantilla>
      <section className="text-start my-4">
        <h1 className="text-marca mb-3">Sobre nosotros</h1>
        <p>
          Ferretería Los Maestros es un negocio de La Serena, en la Región de Coquimbo, que
          acompaña a maestros, contratistas y vecinos en sus proyectos de construcción,
          reparación y mejoras del hogar.
        </p>
        <p>
          Trabajamos con materiales de construcción, pinturas, herramientas manuales y
          eléctricas, electricidad, gasfitería, tornillería, maderas, seguridad y artículos
          de jardín, con stock controlado para que encuentres lo que necesitas.
        </p>

        <h2 className="h4 mt-4">Nuestra misión</h2>
        <p>
          Entregar productos de calidad, a precios justos y con una atención cercana, para que
          cada trabajo se haga bien a la primera.
        </p>

        <h2 className="h4 mt-4">Nuestra visión</h2>
        <p>
          Ser la ferretería de confianza de la región, combinando la atención en tienda con una
          compra simple y segura por internet.
        </p>

        <h2 className="h4 mt-4">Lo que nos mueve</h2>
        <ul>
          <li>Atención honesta y asesoría para elegir el producto correcto.</li>
          <li>Despacho a domicilio en La Serena y Coquimbo, o retiro en tienda.</li>
          <li>Precios claros, con IVA incluido en el total de tu compra.</li>
          <li>Clientes registrados, contratistas y atención de pedidos con seguimiento.</li>
        </ul>

        <section className="d-flex flex-wrap gap-2 my-4">
          <Link to="/catalogo" className="btn btn-marca fw-bold">Ver catálogo</Link>
          <Link to="/contacto" className="btn btn-outline-marca fw-bold">Contáctanos</Link>
        </section>

        <MapaSerena />
      </section>
    </Plantilla>
  )
}

export default NosotrosPage