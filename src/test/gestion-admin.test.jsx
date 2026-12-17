import { describe,it,expect,vi,beforeEach,afterEach } from 'vitest'
import { render,screen,fireEvent,within,waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ManejoStockPage from '../pages/ManejoStockPage'
import CuentaCorrientePage from '../pages/CuentaCorrientePage'
import CrearUsuarioAdmin from '../components/organisms/CrearUsuarioAdmin'
import MisCompras from '../components/organisms/MisCompras'
import TablaUsuarios from '../components/organisms/TablaUsuarios'
import * as categorias from '../api/categoriasApi'
import * as cuenta from '../api/cuentaCorrienteApi'
import * as usuarios from '../api/usuariosApi'

const mock=vi.hoisted(()=>({productos:[],crearNuevoProducto:vi.fn(),guardarEdicionProducto:vi.fn(),borrarProductoInventario:vi.fn(),recargarProductos:vi.fn()}))
vi.mock('../data/CopiaInventario',()=>({useInventario:()=>mock}))
vi.mock('../data/UsuarioContext',()=>({useUsuario:()=>({usuario:{id:1,rol:'Administrador'}})}))
vi.mock('../api/categoriasApi',()=>({listarCategorias:vi.fn()}))
vi.mock('../api/cuentaCorrienteApi',()=>({listarCuentas:vi.fn(),actualizarCuenta:vi.fn(),registrarPago:vi.fn()}))
vi.mock('../api/usuariosApi',()=>({crearUsuario:vi.fn()}))
const p={'Código':'P1','Nombre del producto':'Martillo','Categoría':'Herramientas','P. Compra (CLP)':'500','P. Venta (CLP)':'1000','Stock':'3','Stock mínimo':'2','Destacado':false}
const cliente={id:2,nombre:'Ana Pérez',email:'ana@gmail.com',rol:'Cliente registrado',habilitado:false,limite:0,saldo:1190,compras_pendientes:1,activo:true}
const admin={id:1,nombre:'Admin',email:'admin@maestros.cl',rol:'Administrador',activo:true}
beforeEach(()=>{
  vi.resetAllMocks()
  mock.productos=[p]
  categorias.listarCategorias.mockResolvedValue([{id:1,nombre:'Herramientas'}])
  cuenta.listarCuentas.mockResolvedValue([cliente])
  vi.spyOn(window,'scrollTo').mockImplementation(()=>{})
})
afterEach(()=>vi.restoreAllMocks())
const montar=c=>render(<MemoryRouter>{c}</MemoryRouter>)
describe('Isahac · administración de productos',()=>{
  it('editar stock y destacado transmite datos del formulario',async()=>{
    const {container}=montar(<ManejoStockPage/>)
    await screen.findByRole('option',{name:'Herramientas'})
    fireEvent.click(screen.getByRole('button',{name:'Editar'}))
    expect(screen.getByText('Editando producto: P1')).toBeInTheDocument()
    expect(container.querySelector('[name=codigo]')).toBeDisabled()
    fireEvent.change(container.querySelector('[name=stock]'),{target:{value:'7'}})
    fireEvent.click(screen.getByLabelText(/Producto destacado/))
    fireEvent.click(screen.getByRole('button',{name:'Guardar cambios'}))
    expect(await screen.findByText('Producto P1 actualizado correctamente.')).toBeInTheDocument()
    expect(mock.guardarEdicionProducto).toHaveBeenCalledWith('P1',expect.objectContaining({stock:'7',destacado:true}))
  })
  it('crea un nuevo producto y conserva la tabla responsive',async()=>{
    const {container}=montar(<ManejoStockPage/>)
    await screen.findByRole('option',{name:'Herramientas'})
    const campos={codigo:'P2',nombre:'Taladro',categoria:'Herramientas',precio_compra:'500',precio_venta:'1500',stock:'5',stock_minimo:'2'}
    for(const [name,value] of Object.entries(campos)) fireEvent.change(container.querySelector('[name='+name+']'),{target:{value}})
    fireEvent.click(screen.getByRole('button',{name:'Crear producto'}))
    expect(await screen.findByText('Producto P2 creado correctamente.')).toBeInTheDocument()
    expect(mock.crearNuevoProducto).toHaveBeenCalledWith(expect.objectContaining(campos))
    expect(screen.getByRole('table').parentElement).toHaveClass('table-responsive')
  })
  it('eliminar producto exige confirmación',async()=>{
    vi.spyOn(window,'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
    montar(<ManejoStockPage/>)
    await screen.findByRole('option',{name:'Herramientas'})
    const boton=screen.getByRole('button',{name:'Eliminar'})
    fireEvent.click(boton);expect(mock.borrarProductoInventario).not.toHaveBeenCalled()
    fireEvent.click(boton);expect(await screen.findByText('Producto P1 eliminado.')).toBeInTheDocument()
    expect(mock.borrarProductoInventario).toHaveBeenCalledWith('P1')
  })
})
describe('Isahac · cuenta corriente administración',()=>{
  it('habilita cliente con límite y actualiza la lista',async()=>{
    montar(<CuentaCorrientePage/>)
    const toggle=await screen.findByLabelText('Habilitar cuenta corriente de Ana Pérez')
    expect(screen.getByRole('button',{name:'Guardar'})).toBeDisabled()
    fireEvent.click(toggle)
    fireEvent.change(screen.getByLabelText('Límite de crédito de Ana Pérez'),{target:{value:'10000'}})
    fireEvent.click(screen.getByRole('button',{name:'Guardar'}))
    expect(await screen.findByRole('status')).toHaveTextContent('Cuenta corriente actualizada')
    expect(cuenta.actualizarCuenta).toHaveBeenCalledWith(2,true,10000)
  })
  it('registra pago con confirmación y vuelve a cargar saldo',async()=>{
    vi.spyOn(window,'confirm').mockReturnValue(true)
    cuenta.registrarPago.mockResolvedValue({monto:1190,compras_saldadas:1})
    montar(<CuentaCorrientePage/>)
    const btn=await screen.findByRole('button',{name:'Registrar pago'})
    cuenta.listarCuentas.mockResolvedValue([{...cliente,saldo:0,compras_pendientes:0}])
    fireEvent.click(btn)
    expect(await screen.findByRole('status')).toHaveTextContent('Pago de $1.190 registrado')
    expect(cuenta.registrarPago).toHaveBeenCalledWith(2)
    await waitFor(()=>expect(screen.getByRole('button',{name:'Registrar pago'})).toBeDisabled())
  })
  it('muestra un error devuelto por el servidor',async()=>{
    cuenta.actualizarCuenta.mockRejectedValue(new Error('Límite inválido'))
    montar(<CuentaCorrientePage/>)
    fireEvent.click(await screen.findByLabelText('Habilitar cuenta corriente de Ana Pérez'))
    fireEvent.click(screen.getByRole('button',{name:'Guardar'}))
    expect(await screen.findByRole('status')).toHaveTextContent('Límite inválido')
  })
})
describe('Común · usuarios y compras',()=>{
  function completar(rol,email){
    for(const [label,value] of Object.entries({Nombre:'Ana Pérez',Correo:email,Contraseña:'Clave123'}))fireEvent.change(screen.getByLabelText(label,{exact:true}),{target:{value}})
    fireEvent.change(screen.getByLabelText('Rol'),{target:{value:String(rol)}})
  }
  it('crear administrador con correo externo se bloquea',()=>{
    montar(<CrearUsuarioAdmin/>);completar(1,'ana@gmail.com')
    fireEvent.click(screen.getByRole('button',{name:'Crear usuario'}))
    expect(screen.getByText('Un administrador debe tener un correo @maestros.cl')).toBeInTheDocument()
    expect(usuarios.crearUsuario).not.toHaveBeenCalled()
  })
  it('crear vendedor envía rol numérico y muestra respuesta',async()=>{
    usuarios.crearUsuario.mockResolvedValue({email:'ana@gmail.com',rol:'Vendedor'})
    montar(<CrearUsuarioAdmin/>);completar(2,'ana@gmail.com')
    fireEvent.click(screen.getByRole('button',{name:'Crear usuario'}))
    expect(await screen.findByText('Usuario ana@gmail.com creado como Vendedor.')).toBeInTheDocument()
    expect(usuarios.crearUsuario).toHaveBeenCalledWith(expect.objectContaining({rol_id:2,email:'ana@gmail.com'}))
  })
  it('tabla admin permite eliminar otra cuenta, no la propia',()=>{
    const eliminar=vi.fn()
    montar(<TablaUsuarios usuarios={[admin,cliente]} usuarioActual={admin} onEliminar={eliminar}/>)
    expect(screen.getAllByRole('button',{name:'Eliminar'})).toHaveLength(1)
    fireEvent.click(screen.getByRole('button',{name:'Eliminar'}))
    expect(eliminar).toHaveBeenCalledWith(2)
  })
  it('mis compras presenta estado, deuda y enlace a comprobante',()=>{
    montar(<MisCompras compras={[{id:3,fecha:'16-12-2026',items:[{codigo:'P1',nombre:'Martillo',cantidad:1,precio:1000}],subtotal:1000,envio:0,total:1190,estado:'recibido',pago_pendiente:true,metodo_envio:'retiro'}]}/>)
    expect(screen.getByText('Recibido')).toBeInTheDocument()
    expect(screen.getByText(/Pago pendiente a fin de mes/)).toBeInTheDocument()
    expect(screen.getByRole('link',{name:'Ver comprobante'})).toHaveAttribute('href','/compra/3')
  })
})
