import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import Plantilla from "../components/templates/PlantillaPublica"
import { listarCuentas, actualizarCuenta, registrarPago } from "../api/cuentaCorrienteApi"
import { mensajeDeError } from "../api/axiosClient"

const pesos = (n) => `$${Math.round(n).toLocaleString("es-CL")}`

function FilaCuenta({ cuenta, onGuardar, onPago }) {
  const [habilitado, setHabilitado] = useState(cuenta.habilitado)
  const [limite, setLimite] = useState(String(cuenta.limite))

  useEffect(() => {
    setHabilitado(cuenta.habilitado)
    setLimite(String(cuenta.limite))
  }, [cuenta.habilitado, cuenta.limite])

  const cambiado = habilitado !== cuenta.habilitado || Number(limite) !== cuenta.limite

  return (
    <tr>
      <td>{cuenta.nombre}<br /><small>{cuenta.email}</small></td>
      <td>{cuenta.rol}</td>
      <td>
        <input
          type="checkbox"
          className="form-check-input"
          checked={habilitado}
          onChange={(e) => setHabilitado(e.target.checked)}
          aria-label={`Habilitar cuenta corriente de ${cuenta.nombre}`}
        />
      </td>
      <td style={{ minWidth: "140px" }}>
        <input
          type="number"
          min="0"
          step="1000"
          className="form-control form-control-sm"
          value={limite}
          onChange={(e) => setLimite(e.target.value)}
          aria-label={`Límite de crédito de ${cuenta.nombre}`}
        />
      </td>
      <td>
        {pesos(cuenta.saldo)}
        {cuenta.compras_pendientes > 0 && <small> ({cuenta.compras_pendientes} compras)</small>}
      </td>
      <td>
        <div className="d-flex flex-wrap gap-2">
          <button
            type="button"
            className="btn btn-sm btn-marca fw-bold"
            disabled={!cambiado}
            onClick={() => onGuardar(cuenta.id, habilitado, Number(limite))}
          >
            Guardar
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-marca fw-bold"
            disabled={cuenta.saldo <= 0}
            onClick={() => onPago(cuenta)}
          >
            Registrar pago
          </button>
        </div>
      </td>
    </tr>
  )
}

function CuentaCorrientePage() {
  const [cuentas, setCuentas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState({ ok: false, texto: "" })

  const cargar = async () => {
    try {
      setCuentas(await listarCuentas())
    } catch (error) {
      setMensaje({ ok: false, texto: mensajeDeError(error) })
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargar()
  }, [])

  const guardar = async (id, habilitado, limite) => {
    try {
      await actualizarCuenta(id, habilitado, limite)
      setMensaje({ ok: true, texto: "Cuenta corriente actualizada" })
      await cargar()
    } catch (error) {
      setMensaje({ ok: false, texto: mensajeDeError(error) })
    }
  }

  const pagar = async (cuenta) => {
    if (!window.confirm(`¿Registrar el pago de ${pesos(cuenta.saldo)} de ${cuenta.nombre}?`)) return
    try {
      const r = await registrarPago(cuenta.id)
      setMensaje({ ok: true, texto: `Pago de ${pesos(r.monto)} registrado (${r.compras_saldadas} compras)` })
      await cargar()
    } catch (error) {
      setMensaje({ ok: false, texto: mensajeDeError(error) })
    }
  }

  return (
    <Plantilla>
      <section className="text-start my-4">
        <h1 className="text-marca mb-2">Cuenta corriente</h1>
        <p>
          Habilita a un cliente o contratista y fija su límite de crédito. Sus compras con cuenta
          corriente quedan como pago pendiente a fin de mes hasta que registres el pago.
        </p>

        {mensaje.texto !== "" && (
          <p className={mensaje.ok ? "text-success fw-bold" : "text-warning"} role="status">
            {mensaje.texto}
          </p>
        )}
        {cargando && <p>Cargando clientes...</p>}
        {!cargando && cuentas.length === 0 && <p>No hay clientes registrados.</p>}

        {!cargando && cuentas.length > 0 && (
          <div className="table-responsive">
            <table className="table table-dark table-striped align-middle">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Rol</th>
                  <th>Habilitado</th>
                  <th>Límite</th>
                  <th>Saldo pendiente</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {cuentas.map((cuenta) => (
                  <FilaCuenta key={cuenta.id} cuenta={cuenta} onGuardar={guardar} onPago={pagar} />
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Link to="/administrador" className="btn btn-outline-marca fw-bold mt-3">Volver al panel</Link>
      </section>
    </Plantilla>
  )
}

export default CuentaCorrientePage