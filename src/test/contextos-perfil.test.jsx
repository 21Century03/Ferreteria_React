import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import { UsuarioProvider,useUsuario } from '../data/UsuarioContext'
import { InventarioProvider,useInventario } from '../data/CopiaInventario'
import * as authApi from '../api/authApi'
import * as comprasApi from '../api/comprasApi'
import * as vistosApi from '../api/vistosApi'
import * as productosApi from '../api/productosApi'
import * as carritoApi from '../api/carritoApi'
import * as usuariosApi from '../api/usuariosApi'
import { guardarToken,leerToken } from '../api/axiosClient'
import { construirCambios, validarPerfil, guardarPerfil, eliminarUsuarioLista, pestanasPara } from '../Service/ServicioUsuarios'
import { useEdicionPerfil,useUsuariosAdmin } from '../Service/HooksUsuarios'

vi.mock('../api/authApi',()=>({login:vi.fn(),obtenerPerfil:vi.fn()}))
vi.mock('../api/comprasApi',()=>({listarCompras:vi.fn(),finalizarCompraApi:vi.fn()}))
vi.mock('../api/vistosApi',()=>({listarVistos:vi.fn(),registrarVistoApi:vi.fn()}))
vi.mock('../api/productosApi',()=>({listarProductos:vi.fn(),crearProducto:vi.fn(),editarProducto:vi.fn(),eliminarProductoApi:vi.fn()}))
vi.mock('../api/carritoApi',()=>({listarCarrito:vi.fn(),agregarAlCarrito:vi.fn(),cambiarCantidadCarrito:vi.fn(),cambiarEnvioCarrito:vi.fn(),quitarDelCarrito:vi.fn()}))
vi.mock('../api/usuariosApi',()=>({listarUsuarios:vi.fn(),editarUsuario:vi.fn(),eliminarUsuario:vi.fn()}))
const cliente={id:2,rol:'Cliente registrado',nombre:'Ana Pérez',telefono:'912345678'}
const admin={id:1,rol:'Administrador'}
const item={codigo:'P1',nombre:'Martillo',cantidad:2,precio:1000,envio:'despacho'}
const producto={'Código':'P1','Nombre del producto':'Martillo','Stock':'10'}
beforeEach(()=>{
  localStorage.clear();vi.resetAllMocks()
  authApi.login.mockResolvedValue({accessToken:'test-token'})
  authApi.obtenerPerfil.mockResolvedValue(cliente)
  comprasApi.listarCompras.mockResolvedValue([])
  vistosApi.listarVistos.mockResolvedValue([])
  productosApi.listarProductos.mockResolvedValue([producto])
  carritoApi.listarCarrito.mockResolvedValue([item])
})
describe('Matías · persistencia de sesión',()=>{
  it('al montar con token rehidrata perfil y carga historial; logout borra token',async()=>{
    guardarToken('persistente')
    const {result}=renderHook(useUsuario,{wrapper:UsuarioProvider})
    await waitFor(()=>expect(result.current.usuario).toEqual(cliente))
    expect(result.current.cargando).toBe(false)
    expect(vistosApi.listarVistos).toHaveBeenCalled()
    expect(comprasApi.listarCompras).toHaveBeenCalled()
    act(()=>result.current.cerrarSesion())
    expect(result.current.usuario).toBeNull()
    expect(leerToken()).toBeNull()
  })
  it('token inválido al recargar se elimina',async()=>{
    guardarToken('expirado')
    authApi.obtenerPerfil.mockRejectedValue(new Error('401'))
    const {result}=renderHook(useUsuario,{wrapper:UsuarioProvider})
    await waitFor(()=>expect(result.current.cargando).toBe(false))
    expect(result.current.usuario).toBeNull()
    expect(leerToken()).toBeNull()
  })
  it('login guarda token y sesión-expirada limpia perfil',async()=>{
    const {result}=renderHook(useUsuario,{wrapper:UsuarioProvider})
    await act(async()=>{await result.current.iniciarSesion('ana@gmail.com','Clave123')})
    expect(leerToken()).toBe('test-token')
    expect(result.current.usuario).toEqual(cliente)
    act(()=>window.dispatchEvent(new Event('sesion-expirada')))
    expect(result.current.usuario).toBeNull()
  })
})
describe('Isahac · InventarioProvider',()=>{
  const Wrapper=({children})=><UsuarioProvider><InventarioProvider>{children}</InventarioProvider></UsuarioProvider>
  async function montar(){
    guardarToken('persistente')
    const h=renderHook(useInventario,{wrapper:Wrapper})
    await waitFor(()=>expect(h.result.current.carrito).toEqual([item]))
    return h
  }
  it('calcula subtotal, IVA y envío una sola vez; cambia a retiro',async()=>{
    const {result}=await montar()
    expect(result.current.subtotal).toBe(2000)
    expect(result.current.costoEnvio).toBe(3990)
    expect(result.current.totalConIva).toBe(6370)
    carritoApi.cambiarEnvioCarrito.mockResolvedValue([{...item,envio:'retiro'}])
    await act(async()=>{expect((await result.current.pasarTodoARetiro()).ok).toBe(true)})
    expect(carritoApi.cambiarEnvioCarrito).toHaveBeenCalledWith('P1','retiro')
    expect(result.current.totalConIva).toBe(2380)
  })
  it('sumar, restar y eliminar actualizan según respuesta',async()=>{
    const {result}=await montar()
    carritoApi.agregarAlCarrito.mockResolvedValue([{...item,cantidad:3}])
    await act(async()=>{expect((await result.current.agregarProducto('P1',1)).ok).toBe(true)})
    expect(result.current.carrito[0].cantidad).toBe(3)
    carritoApi.cambiarCantidadCarrito.mockResolvedValue([{...item,cantidad:2}])
    await act(async()=>{await result.current.restarProducto('P1')})
    expect(carritoApi.cambiarCantidadCarrito).toHaveBeenCalledWith('P1',2)
    carritoApi.quitarDelCarrito.mockResolvedValue([])
    await act(async()=>{await result.current.eliminarProducto('P1')})
    expect(result.current.carrito).toEqual([])
  })
  it('compra exitosa limpia carrito, recarga stock y devuelve comprobante',async()=>{
    const {result}=await montar()
    comprasApi.finalizarCompraApi.mockResolvedValue({id:9})
    await act(async()=>{expect(await result.current.finalizarCompra({forma_pago:'contado'})).toMatchObject({ok:true,compra:{id:9}})})
    expect(result.current.carrito).toEqual([])
    expect(productosApi.listarProductos).toHaveBeenCalledTimes(2)
  })
  it('compra rechazada conserva carrito',async()=>{
    const {result}=await montar()
    comprasApi.finalizarCompraApi.mockRejectedValue(new Error('Sin stock'))
    await act(async()=>{expect(await result.current.finalizarCompra()).toMatchObject({ok:false,mensaje:'Sin stock'})})
    expect(result.current.carrito).toEqual([item])
  })
  it('crea, modifica y elimina productos según la API',async()=>{
    const {result}=await montar()
    const nuevo={'Código':'P2','Stock':'3'}
    productosApi.crearProducto.mockResolvedValue(nuevo)
    await act(async()=>{await result.current.crearNuevoProducto(nuevo)})
    expect(result.current.productos).toContainEqual(nuevo)
    productosApi.editarProducto.mockResolvedValue({...producto,Stock:'2'})
    await act(async()=>{await result.current.actualizarProducto('P1',2)})
    expect(result.current.productos[0].Stock).toBe('2')
    await act(async()=>{await result.current.borrarProductoInventario('P2')})
    expect(result.current.productos).toHaveLength(1)
  })
})
describe('Juan · perfil y usuarios',()=>{
  it('valida nombre y teléfono, envía solo cambios',()=>{
    expect(validarPerfil({nombre:'x',telefono:'abc'})).toMatchObject({nombre:expect.any(String),telefono:expect.any(String)})
    expect(construirCambios(cliente,{nombre:' Ana Pérez ',telefono:''})).toEqual({telefono:null})
    expect(validarPerfil({nombre:'Ana Pérez',telefono:''})).toEqual({})
  })
  it('guardar perfil inválido no llama API; sin cambios tampoco',async()=>{
    expect((await guardarPerfil(cliente,{nombre:'',telefono:''})).ok).toBe(false)
    expect((await guardarPerfil(cliente,{nombre:cliente.nombre,telefono:cliente.telefono})).mensaje).toBe('No hay cambios para guardar')
    expect(usuariosApi.editarUsuario).not.toHaveBeenCalled()
  })
  it('hook de edición actualiza usuario y sale del modo editar',async()=>{
    usuariosApi.editarUsuario.mockResolvedValue({nombre:'Ana Nueva'})
    const alActualizar=vi.fn()
    const {result}=renderHook(()=>useEdicionPerfil(cliente,alActualizar))
    act(()=>result.current.iniciar())
    expect(result.current.editando).toBe(true)
    act(()=>result.current.cambiar('nombre','Ana Nueva'))
    await act(async()=>{await result.current.guardar()})
    expect(usuariosApi.editarUsuario).toHaveBeenCalledWith(2,{nombre:'Ana Nueva'})
    expect(alActualizar).toHaveBeenCalledWith({...cliente,nombre:'Ana Nueva'})
    expect(result.current.editando).toBe(false)
  })
  it('solo admin elimina otra cuenta y actualiza lista',async()=>{
    const lista=[admin,cliente]
    expect((await eliminarUsuarioLista(cliente,lista,1)).ok).toBe(false)
    expect((await eliminarUsuarioLista(admin,lista,1)).ok).toBe(false)
    usuariosApi.listarUsuarios.mockResolvedValue(lista)
    const {result}=renderHook(()=>useUsuariosAdmin(admin))
    await waitFor(()=>expect(result.current.usuarios).toEqual(lista))
    await act(async()=>{await result.current.eliminar(2)})
    expect(result.current.usuarios).toEqual([admin])
    expect(usuariosApi.eliminarUsuario).toHaveBeenCalledWith(2)
  })
  it('pestañas dependen del rol',()=>{
    const cantidades={usuarios:2,vistos:1,compras:3,carrito:4}
    expect(pestanasPara(admin,cantidades).map(x=>x.id)).toContain('usuarios')
    expect(pestanasPara(cliente,cantidades).map(x=>x.id)).toContain('compras')
  })
})
