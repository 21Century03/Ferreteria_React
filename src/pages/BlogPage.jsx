import { Link } from "react-router-dom"
import Plantilla from "../components/templates/PlantillaPublica"

const ENTRADAS = [
  {
    id: "elegir-pintura",
    titulo: "Cómo elegir la pintura correcta para cada superficie",
    fecha: "20 de noviembre de 2026",
    autor: "Equipo Ferretería Los Maestros",
    resumen: "Látex, esmalte o antihumedad: qué usar en muros, madera y metal.",
    parrafos: [
      "Para muros interiores y exteriores lo más habitual es la pintura látex: se diluye con agua, seca rápido y se limpia fácil. Elige la versión exterior si la pared recibe sol y lluvia.",
      "El esmalte sintético es la opción para madera y metal, porque forma una capa resistente y lavable. En muros con humedad conviene una pintura antihumedad, y antes de pintar hay que resolver la causa de la humedad.",
      "Sea cual sea la pintura, la preparación manda: lija, limpia el polvo y repara las grietas. Revisa en el envase el rendimiento y el tiempo de secado antes de calcular cuántos galones llevar.",
    ],
  },
  {
    id: "tacos-y-tornillos",
    titulo: "Tacos y tornillos: guía rápida para no fallar",
    fecha: "2 de diciembre de 2026",
    autor: "Equipo Ferretería Los Maestros",
    resumen: "Cómo combinar el taco, el tornillo y el material de la pared.",
    parrafos: [
      "El taco se elige según el material donde vas a fijar: hormigón, ladrillo, bloque o tabique de volcanita. Cada uno pide un tipo de taco y una broca adecuada.",
      "El tornillo debe calzar con el diámetro del taco y tener un largo suficiente para atravesar lo que fijas y quedar bien anclado en la pared. Para cargas pesadas conviene usar anclajes metálicos o químicos.",
      "Taladra siempre con la broca indicada, limpia el polvo del agujero y no fuerces el tornillo. Si tienes dudas sobre el peso que soportará la fijación, consúltanos en la tienda.",
    ],
  },
]

function BlogPage() {
  return (
    <Plantilla>
      <section className="text-start my-4">
        <h1 className="text-marca mb-1">Blog</h1>
        <p className="mb-4">Consejos prácticos para tus proyectos.</p>

        {ENTRADAS.map((entrada) => (
          <article key={entrada.id} className="bg-black text-white rounded-3 p-4 mb-4">
            <h2 className="h4 text-marca">{entrada.titulo}</h2>
            <p className="small mb-3">{entrada.fecha} · {entrada.autor}</p>
            <p className="fw-bold">{entrada.resumen}</p>
            {entrada.parrafos.map((texto, i) => (
              <p key={i}>{texto}</p>
            ))}
          </article>
        ))}

        <Link to="/catalogo" className="btn btn-marca fw-bold">Ver catálogo</Link>
      </section>
    </Plantilla>
  )
}

export default BlogPage