import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import CrearUsuario from '../components/organisms/CrearUsuario'
import CarritoPanel from '../components/organisms/CarritoPanel'
import CuentaCorrienteResumen from '../components/organisms/CuentaCorrienteResumen'
import { registrar } from '../api/authApi'
import { obtenerCobertura } from '../api/comprasApi'
import { miCuenta } from '../api/cuentaCorrienteApi'

const inventario=vi.hoisted(()=>({carrito:[],subtotal:1000,costoEnvio:0,totalConIva:1190,agregarProducto:vi.fn(),restarProducto:vi.fn(),eliminarProducto:vi.fn(),pasarTodoARetiro:vi.fn(),finalizarCompra:vi.fn()}))
const sesion=vi.hoisted(()=>({usuario:{id:1},recargarCompras:vi.fn()}))
vi.mock('../data/CopiaInventario',()=>({useInventario:()=>inventario}))
vi.mock('../data/UsuarioContext',()=>({useUsuario:()=>sesion}))
vi.mock('../api/authApi',()=>({registrar:vi.fn()}))
vi.mock('../api/comprasApi',()=>({obtenerCobertura:vi.fn()}))
vi.mock('../api/cuentaCorrienteApi',()=>({miCuenta:vi.fn()}))
vi.mock('../data/ImgProductos',()=>({ImgProductos:{}}))
beforeEach(()=>{
  vi.resetAllMocks()
  sesion.usuario={id:1}
  inventario.carrito=[{codigo:'P1',nombre:'Martillo',precio:1000,cantidad:1,envio:'retiro'}]
  inventario.totalConIva=1190
  obtenerCobertura.mockResolvedValue({comunas:['La Serena','Coquimbo']})
  miCuenta.mockResolvedValue({habilitado:false})
})
const montar = componente=>render(<MemoryRouter>{componente}</MemoryRouter>)
function llenar(cambios={}){
  const datos={Nombre:' Ana Pérez ',Teléfono:'912345678',Correo:'ANA@GMAIL.COM',Contraseña:'Clave123','Repetir contraseña':'Clave123',...cambios}
  for(const [label,value] of Object.entries(datos))fireEvent.change(screen.getByLabelText(label,{exact:true}),{target:{value}})
}
const crear=()=>fireEvent.click(screen.getByRole('button',{name:'Crear cuenta'}))
describe('Isahac · registro de clientes',()=>{
  it('campos vacíos no envían registro',()=>{
    montar(<CrearUsuario/>);crear()
    expect(screen.getByText('El nombre no puede estar vacío')).toBeInTheDocument()
    expect(screen.getByText('Las contraseñas no coinciden')).toBeInTheDocument()
    expect(registrar).not.toHaveBeenCalled()
  })
  it('contraseña distinta y dominio corporativo impiden registro',()=>{
    montar(<CrearUsuario/>);llenar({Correo:'a@maestros.cl','Repetir contraseña':'Otra123'});crear()
    expect(screen.getByText('Los correos @maestros.cl los crea un administrador')).toBeInTheDocument()
    expect(screen.getByText('Las contraseñas no coinciden')).toBeInTheDocument()
    expect(registrar).not.toHaveBeenCalled()
  })
  it('registra los datos normalizados y navega al login',async()=>{
    registrar.mockResolvedValue({})
    render(<MemoryRouter><Routes><Route path="/" element={<CrearUsuario/>}/><Route path="/login" element={<p>REGISTRO COMPLETO</p>}/></Routes></MemoryRouter>)
    llenar();crear()
    expect(await screen.findByText(/Cuenta creada/)).toBeInTheDocument()
    expect(registrar).toHaveBeenCalledWith({nombre:'Ana Pérez',telefono:'912345678',email:'ana@gmail.com',password:'Clave123'})
    expect(await screen.findByText('REGISTRO COMPLETO',{}, {timeout:2500})).toBeInTheDocument()
  })
  it('correo duplicado muestra conflicto 409',async()=>{
    registrar.mockRejectedValue({response:{status:409,data:{error:'Correo duplicado'}}})
    montar(<CrearUsuario/>);llenar();crear()
    expect(await screen.findByText('Correo duplicado')).toBeInTheDocument()
  })
})
describe('Isahac · checkout y cuenta corriente',()=>{
  const finalizar=()=>fireEvent.click(screen.getByRole('button',{name:'Finalizar compra'}))
  it('sin sesión invita al login',()=>{
    sesion.usuario=null
    montar(<CarritoPanel/>)
    expect(screen.getByText('Inicia sesión para ver tu carrito')).toBeInTheDocument()
  })
  it('carrito vacío muestra aviso',async()=>{
    inventario.carrito=[]
    montar(<CarritoPanel/>)
    expect(screen.getByText('Tu carrito está vacío')).toBeInTheDocument()
    await waitFor(()=>expect(miCuenta).toHaveBeenCalled())
  })
  it('despacho exige dirección y comuna; fuera de cobertura no finaliza',async()=>{
    inventario.carrito[0].envio='despacho'
    montar(<CarritoPanel/>)
    await screen.findByRole('option',{name:'La Serena'})
    finalizar()
    expect(screen.getByText('Ingresa tu dirección de despacho')).toBeInTheDocument()
    fireEvent.change(screen.getByPlaceholderText('Dirección (calle y número)'),{target:{value:'Calle 123'}})
    finalizar()
    expect(screen.getByText('Selecciona tu comuna',{selector:'p'})).toBeInTheDocument()
    fireEvent.change(screen.getByRole('combobox'),{target:{value:'__otra'}})
    finalizar()
    expect(screen.getByText('No tenemos despacho a tu comuna. Cambia tu pedido a retiro en tienda.')).toBeInTheDocument()
    expect(inventario.finalizarCompra).not.toHaveBeenCalled()
    inventario.pasarTodoARetiro.mockResolvedValue({ok:true})
    fireEvent.click(screen.getByRole('button',{name:'Cambiar a retiro en tienda'}))
    expect(await screen.findByText('Tu pedido quedó con retiro en tienda')).toBeInTheDocument()
  })
  it('bloquea crédito insuficiente antes de comprar',async()=>{
    miCuenta.mockResolvedValue({habilitado:true,disponible:500})
    montar(<CarritoPanel/>)
    await screen.findByText(/Crédito disponible/)
    fireEvent.change(screen.getByRole('combobox'),{target:{value:'cuenta_corriente'}})
    finalizar()
    expect(screen.getByText('La compra supera tu crédito disponible de $500')).toBeInTheDocument()
    expect(inventario.finalizarCompra).not.toHaveBeenCalled()
  })
  it('compra válida con crédito recarga historial y abre comprobante',async()=>{
    miCuenta.mockResolvedValue({habilitado:true,disponible:2000})
    inventario.finalizarCompra.mockResolvedValue({ok:true,compra:{id:8}})
    render(<MemoryRouter><Routes><Route path="/" element={<CarritoPanel/>}/><Route path="/compra/8" element={<p>COMPROBANTE 8</p>}/></Routes></MemoryRouter>)
    await screen.findByText(/Crédito disponible/)
    fireEvent.change(screen.getByRole('combobox'),{target:{value:'cuenta_corriente'}})
    finalizar()
    expect(await screen.findByText('COMPROBANTE 8')).toBeInTheDocument()
    expect(inventario.finalizarCompra).toHaveBeenCalledWith({direccion:'',comuna:'',forma_pago:'cuenta_corriente'})
    expect(sesion.recargarCompras).toHaveBeenCalled()
  })
  it('rechazo del backend se muestra y no navega',async()=>{
    inventario.finalizarCompra.mockResolvedValue({ok:false,mensaje:'Sin stock suficiente'})
    montar(<CarritoPanel/>);finalizar()
    expect(await screen.findByText('Sin stock suficiente')).toBeInTheDocument()
    expect(sesion.recargarCompras).not.toHaveBeenCalled()
  })
  it('resumen muestra saldo y enlace al comprobante',async()=>{
    miCuenta.mockResolvedValue({habilitado:true,limite:10000,saldo:1190,disponible:8810,pendientes:[{id:8,fecha:'2026-12-16',total:1190}]})
    montar(<CuentaCorrienteResumen/>)
    expect(await screen.findByText('Mi cuenta corriente')).toBeInTheDocument()
    expect(screen.getByRole('link',{name:'Compra N° 8'})).toHaveAttribute('href','/compra/8')
    expect(screen.getByText(/Pago pendiente a fin de mes/)).toHaveTextContent('$1.190')
  })
})
