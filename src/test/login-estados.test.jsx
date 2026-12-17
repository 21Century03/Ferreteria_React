import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import Login from '../components/organisms/Login'
import GestionPedidosPage from '../pages/GestionPedidosPage'
import ComprobantePage from '../pages/ComprobantePage'
import RutaProtegida from '../components/templates/RutaProtegida'
import { siguientesEstados, pasosSeguimiento, textoEntrega, textoPago } from '../Service/EstadosCompra'
import { listarGestion, cambiarEstadoCompra, obtenerCompra } from '../api/comprasApi'

const sesion=vi.hoisted(()=>({usuario:null,cargando:false,iniciarSesion:vi.fn()}))
vi.mock('../data/UsuarioContext',()=>({useUsuario:()=>sesion}))
vi.mock('../api/comprasApi',()=>({listarGestion:vi.fn(),cambiarEstadoCompra:vi.fn(),obtenerCompra:vi.fn()}))
beforeEach(()=>{vi.resetAllMocks();sesion.usuario=null;sesion.cargando=false})
function montarLogin(){
  render(<MemoryRouter initialEntries={['/login']}><Routes>
    <Route path="/login" element={<Login/>}/><Route path="/usuario" element={<p>CLIENTE AUTENTICADO</p>}/>
    <Route path="/administrador" element={<p>ADMIN AUTENTICADO</p>}/>
  </Routes></MemoryRouter>)
}
function rellenar(){
  fireEvent.change(screen.getByLabelText('Correo'),{target:{value:' TEST@GMAIL.COM '}})
  fireEvent.change(screen.getByLabelText('Contraseña'),{target:{value:'Clave123'}})
}
const login=()=>fireEvent.click(screen.getByRole('button',{name:'Login'}))
describe('Matías · login y permisos',()=>{
  it('login vacío impide llamar a iniciar sesión',()=>{
    montarLogin();login()
    expect(screen.getByText('El correo electrónico no es válido')).toBeInTheDocument()
    expect(screen.getByText('La contraseña no puede estar vacía')).toBeInTheDocument()
    expect(sesion.iniciarSesion).not.toHaveBeenCalled()
  })
  it.each([['Administrador','ADMIN AUTENTICADO'],['Cliente registrado','CLIENTE AUTENTICADO']])('login válido redirige por rol %s',async(rol,texto)=>{
    sesion.iniciarSesion.mockResolvedValue({rol})
    montarLogin();rellenar();login()
    expect(await screen.findByText(texto)).toBeInTheDocument()
    expect(sesion.iniciarSesion).toHaveBeenCalledWith('test@gmail.com','Clave123')
  })
  it('credenciales inválidas muestran respuesta del servidor',async()=>{
    sesion.iniciarSesion.mockRejectedValue({response:{data:{error:'Credenciales inválidas'}}})
    montarLogin();rellenar();login()
    expect(await screen.findByText('Credenciales inválidas')).toBeInTheDocument()
  })
  it.each([['Vendedor',true],['Cliente registrado',false],['Administrador',true]])('acceso a pedidos por rol %s',(rol,permitido)=>{
    sesion.usuario={rol}
    render(<MemoryRouter><RutaProtegida roles={['Administrador','Vendedor']}><p>GESTIÓN</p></RutaProtegida></MemoryRouter>)
    if(permitido) expect(screen.getByText('GESTIÓN')).toBeInTheDocument()
    else expect(screen.getByText('Acceso restringido')).toBeInTheDocument()
  })
})
describe('Matías · estados y comprobante',()=>{
  it('despacho y retiro tienen pasos y transiciones distintas',()=>{
    expect(pasosSeguimiento('despacho')).toEqual(['recibido','en_preparacion','despachado','entregado'])
    expect(pasosSeguimiento('retiro')).toEqual(['recibido','en_preparacion','listo_retiro','entregado'])
    expect(siguientesEstados({estado:'en_preparacion',metodo_envio:'despacho'})).toEqual(['despachado','cancelado'])
    expect(siguientesEstados({estado:'en_preparacion',metodo_envio:'retiro'})).toEqual(['listo_retiro','cancelado'])
  })
  it.each(['cancelado','entregado','desconocido'])('estado %s no permite transiciones',(estado)=>{
    expect(siguientesEstados({estado,metodo_envio:'retiro'})).toEqual([])
  })
  it('texto de entrega y pago refleja los datos',()=>{
    expect(textoEntrega({metodo_envio:'retiro'})).toBe('Retiro en tienda')
    expect(textoEntrega({metodo_envio:'despacho'})).toBe('Despacho a domicilio')
    expect(textoEntrega({metodo_envio:'despacho',direccion:'Calle 123',comuna:'La Serena'})).toBe('Despacho a Calle 123, La Serena')
    expect(textoPago({pago_pendiente:true})).toBe('Pago pendiente a fin de mes')
    expect(textoPago({pago_pendiente:false})).toBe('Pagado')
  })
  const pedido={id:7,fecha:'16-12-2026',cliente:'Ana',email:'ana@gmail.com',estado:'recibido',metodo_envio:'retiro',pago_pendiente:false,total:1190,subtotal:1000,iva:190,envio:0,items:[{codigo:'P1',nombre:'Martillo',cantidad:1,precio:1000}]}
  it('gestión actualiza un pedido tras respuesta de API',async()=>{
    listarGestion.mockResolvedValue([pedido])
    cambiarEstadoCompra.mockResolvedValue({...pedido,estado:'en_preparacion'})
    render(<MemoryRouter><GestionPedidosPage/></MemoryRouter>)
    await screen.findByText('Ana')
    const selector=screen.getByRole('combobox',{name:''})
    fireEvent.change(selector,{target:{value:'en_preparacion'}})
    expect(await screen.findByText('Pedido N° 7: En preparación')).toBeInTheDocument()
    expect(cambiarEstadoCompra).toHaveBeenCalledWith(7,'en_preparacion')
  })
  it('comprobante muestra detalle, total y seguimiento',async()=>{
    obtenerCompra.mockResolvedValue({...pedido,estado:'listo_retiro',pago_pendiente:true})
    render(<MemoryRouter initialEntries={['/compra/7']}><Routes><Route path="/compra/:id" element={<ComprobantePage/>}/></Routes></MemoryRouter>)
    expect(await screen.findByText('Comprobante N° 7')).toBeInTheDocument()
    expect(screen.getByText('Pago pendiente a fin de mes')).toBeInTheDocument()
    expect(screen.getByText('Total: $1190')).toBeInTheDocument()
    expect(screen.getByText(/Martillo x 1/)).toBeInTheDocument()
    expect(screen.getByText('✓ Listo para retiro')).toBeInTheDocument()
    expect(obtenerCompra).toHaveBeenCalledWith('7')
  })
})
