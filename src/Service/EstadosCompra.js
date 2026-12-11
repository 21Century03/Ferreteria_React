export const ETIQUETA_ESTADO = {
  recibido: "Recibido",
  en_preparacion: "En preparación",
  despachado: "Despachado",
  listo_retiro: "Listo para retiro",
  entregado: "Entregado",
  cancelado: "Cancelado",
}

// Pasos del seguimiento según cómo se entrega el pedido
export const pasosSeguimiento = (metodoEnvio) => [
  "recibido",
  "en_preparacion",
  metodoEnvio === "despacho" ? "despachado" : "listo_retiro",
  "entregado",
]

export const textoPago = (compra) =>
  compra.pago_pendiente ? "Pago pendiente a fin de mes" : "Pagado"

export const textoEntrega = (compra) => {
  if (compra.metodo_envio !== "despacho") return "Retiro en tienda"
  if (!compra.direccion) return "Despacho a domicilio"
  return `Despacho a ${compra.direccion}, ${compra.comuna}`
}

// Transiciones permitidas (deben coincidir con las del backend)
const SIGUIENTES = {
  recibido: ["en_preparacion", "cancelado"],
  en_preparacion: ["despachado", "listo_retiro", "cancelado"],
  despachado: ["entregado"],
  listo_retiro: ["entregado"],
  entregado: [],
  cancelado: [],
}

// Estados a los que puede pasar un pedido (despachado solo si es despacho, listo_retiro solo si es retiro)
export const siguientesEstados = (compra) => {
  const noAplica = compra.metodo_envio === "despacho" ? "listo_retiro" : "despachado"
  return (SIGUIENTES[compra.estado] ?? []).filter((estado) => estado !== noAplica)
}