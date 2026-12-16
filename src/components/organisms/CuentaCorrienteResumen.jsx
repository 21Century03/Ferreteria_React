import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { miCuenta } from "../../api/cuentaCorrienteApi"

const pesos = (n) => `$${Math.round(n).toLocaleString("es-CL")}`

function CuentaCorrienteResumen() {
  const [cuenta, setCuenta] = useState(null)

  useEffect(() => {
    miCuenta()
      .then(setCuenta)
      .catch(() => setCuenta(null))
  }, [])

  if (!cuenta || !cuenta.habilitado) return null

  return (
    <section className="bg-black text-white rounded-3 p-3 mb-4">
      <h2 className="h5 text-marca">Mi cuenta corriente</h2>
      <p className="mb-1">Límite de crédito: {pesos(cuenta.limite)}</p>
      <p className="mb-1">
        Pago pendiente a fin de mes: <strong>{pesos(cuenta.saldo)}</strong>
      </p>
      <p className="mb-2">Crédito disponible: {pesos(cuenta.disponible)}</p>

      {cuenta.pendientes.length > 0 && (
        <ul className="mb-0">
          {cuenta.pendientes.map((c) => (
            <li key={c.id}>
              <Link to={`/compra/${c.id}`} className="text-white">
                Compra N° {c.id}
              </Link>{" "}
              - {new Date(c.fecha).toLocaleDateString("es-CL")} - {pesos(c.total)}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default CuentaCorrienteResumen