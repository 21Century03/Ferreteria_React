import FilaCompra from "../molecules/FilaCompra"

function MisCompras(props) {
  if (props.compras.length === 0) {
    return (
      <section>
        <h2>Mis compras</h2>
        <p>Aún no has realizado compras.</p>
      </section>
    )
  }

  return (
    <section>
      <h2>Mis compras</h2>
      <ul className="list-group">
        {props.compras.map((compra) => (
          <FilaCompra
            key={compra.id}
            id={compra.id}
            fecha={compra.fecha}
            items={compra.items}
            subtotal={compra.subtotal}
            envio={compra.envio}
            total={compra.total}
            estado={compra.estado}
            pago_pendiente={compra.pago_pendiente}
            metodo_envio={compra.metodo_envio}
            direccion={compra.direccion}
            comuna={compra.comuna}
          />
        ))}
      </ul>
    </section>
  )
}

export default MisCompras