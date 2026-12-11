import { Link } from "react-router-dom"
import { ETIQUETA_ESTADO, textoPago, textoEntrega } from "../../Service/EstadosCompra"

function FilaCompra(props) {
  const compra = {
    pago_pendiente: props.pago_pendiente,
    metodo_envio: props.metodo_envio,
    direccion: props.direccion,
    comuna: props.comuna,
  }

  return (
    <li className="list-group-item">
      <p className="fw-bold mb-1">Compra N° {props.id} - {props.fecha}</p>
      <p className="mb-1">
        Estado: <strong>{ETIQUETA_ESTADO[props.estado] ?? props.estado}</strong> · {textoPago(compra)}
      </p>
      <p className="mb-2">Entrega: {textoEntrega(compra)}</p>

      {props.items.map((item) => (
        <p key={item.codigo} className="mb-1">
          {item.nombre} x {item.cantidad} - ${item.precio * item.cantidad}
        </p>
      ))}

      <p className="mb-1">Subtotal: ${props.subtotal}</p>
      {props.envio > 0 && <p className="mb-1">Envío a domicilio: ${props.envio}</p>}
      <p className="fw-bold mb-2">Total con IVA: ${props.total}</p>
      <Link to={`/compra/${props.id}`} className="btn btn-sm btn-marca fw-bold">
        Ver comprobante
      </Link>
    </li>
  )
}

export default FilaCompra