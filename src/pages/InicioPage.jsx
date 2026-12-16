import { Link } from "react-router-dom";
import PlantillaPublica from "../components/templates/PlantillaPublica";
import Item from "../components/molecules/itemForma";
import { useInventario } from "../data/CopiaInventario";
import { ImgProductos } from "../data/ImgProductos";
import imgCategoria from "../data/imgCategoria";
import '../Styles/InicioPage.css';
import MapaSerena from "../components/organisms/MapaSerena";

function Inicio() {
  const { productos } = useInventario();
  const categorias = [...new Set(productos.map((p) => p["Categoría"]))];
  const destacados = productos.filter((p) => p["Destacado"]).slice(0, 4);

  return (
    <PlantillaPublica>
      <section className="inicio">
        <h1>Ferretería Los Maestros</h1>
        <p>Materiales, herramientas y todo lo que necesitas para tu proyecto.</p>
        <Link to="/catalogo" className="btn-productos">Ver catálogo</Link>
      </section>

      {destacados.length > 0 && (
        <section className="my-4">
          <h2 className="mb-3">Productos destacados</h2>
          <div className="row g-3">
            {destacados.map((p) => (
              <div key={p["Código"]} className="col-12 col-sm-6 col-lg-3">
                <Item
                  codigo={p["Código"]}
                  nombre={p["Nombre del producto"]}
                  precio={p["P. Venta (CLP)"]}
                  stock={p["Stock"]}
                  imagen={ImgProductos[p["Código"]]}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="categorias">
        <h2>Nuestras categorías</h2>
        <div className="categorias-container">
          {categorias.map((c) => (
            <div key={c} className="categoria">
              <Link to="/catalogo" className="btn-categoria">
                {imgCategoria[c] && (
                  <img
                    src={imgCategoria[c]}
                    alt={c}
                    className="btn-categoria__img"
                  />
                )}
                <span className="btn-categoria__texto">{c}</span>
              </Link>
            </div>
          ))}
        </div>
      </section>
       <MapaSerena />
    </PlantillaPublica>
  )
}

export default Inicio