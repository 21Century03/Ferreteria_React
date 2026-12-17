import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import api, { guardarToken, leerToken, borrarToken, mensajeDeError } from '../api/axiosClient'
import * as auth from '../api/authApi'
import * as usuarios from '../api/usuariosApi'
import * as productos from '../api/productosApi'
import * as carrito from '../api/carritoApi'
import * as compras from '../api/comprasApi'
import * as categorias from '../api/categoriasApi'
import * as contacto from '../api/contactoApi'
import * as cuenta from '../api/cuentaCorrienteApi'
import * as reportes from '../api/reportesApi'
import * as vistos from '../api/vistosApi'

const adaptadorOriginal=api.defaults.adapter
let adapter
beforeEach(()=>{
  localStorage.clear()
  adapter=vi.fn(async config=>({status:200,statusText:'OK',data:[],headers:{},config}))
  api.defaults.adapter=adapter
})
afterEach(()=>{api.defaults.adapter=adaptadorOriginal;localStorage.clear()})
function respuesta(data){adapter.mockImplementationOnce(async config=>({status:200,statusText:'OK',data,headers:{},config}))}
function comprobar(method,url,body,params){
  const c=adapter.mock.calls.at(-1)[0]
  expect(c.method).toBe(method)
  expect(c.url).toBe(url)
  if(body!==undefined)expect(JSON.parse(c.data)).toEqual(body)
  if(params!==undefined)expect(c.params).toEqual(params)
}
describe('Común · Axios sin red (adaptador simulado)',()=>{
  it('persiste token y lo manda como Bearer',async()=>{
    guardarToken('token-demo')
    expect(leerToken()).toBe('token-demo')
    await auth.obtenerPerfil()
    comprobar('get','/api/v1/auth/me')
    expect(adapter.mock.calls[0][0].headers.Authorization).toBe('Bearer token-demo')
    borrarToken()
    expect(leerToken()).toBeNull()
  })
  it('401 borra token y notifica sesión expirada; 403 conserva sesión',async()=>{
    guardarToken('token-demo')
    const listener=vi.fn()
    window.addEventListener('sesion-expirada',listener)
    try {
      adapter.mockRejectedValueOnce({response:{status:403,data:{error:'Sin permisos'}}})
      await expect(auth.obtenerPerfil()).rejects.toMatchObject({response:{status:403}})
      expect(leerToken()).toBe('token-demo')
      adapter.mockRejectedValueOnce({response:{status:401,data:{error:'Expiró'}}})
      await expect(auth.obtenerPerfil()).rejects.toMatchObject({response:{status:401}})
      expect(leerToken()).toBeNull()
      expect(listener).toHaveBeenCalledTimes(1)
    } finally { window.removeEventListener('sesion-expirada',listener) }
  })
  it('transforma errores con detalle, servidor, red y genéricos',()=>{
    expect(mensajeDeError({response:{data:{detalles:[{mensaje:'A'},{mensaje:'B'}]}}})).toBe('A. B')
    expect(mensajeDeError({response:{data:{}}})).toBe('Error en el servidor')
    expect(mensajeDeError({request:{}})).toBe('No se pudo conectar con el servidor')
    expect(mensajeDeError(new Error('fallo'))).toBe('fallo')
  })
})
describe('Juan · API de contacto y catálogo',()=>{
  it('POST contacto envía cuerpo y devuelve respuesta',async()=>{
    const datos={nombre:'Ana',email:'ana@gmail.com',mensaje:'Mensaje de prueba'}
    respuesta({mensaje:'Recibido'})
    expect(await contacto.enviarMensaje(datos)).toEqual({mensaje:'Recibido'})
    comprobar('post','/api/v1/contacto',datos)
  })
  it('CRUD productos adapta datos y codifica código',async()=>{
    const producto={codigo:'A/B',nombre:'Taladro',categoria:'Herramientas',precio_compra:500,precio_venta:1000,stock:3,stock_minimo:1,destacado:true}
    respuesta([producto]);expect((await productos.listarProductos())[0]['Código']).toBe('A/B');comprobar('get','/api/v1/productos')
    respuesta(producto);await productos.obtenerProducto('A/B');comprobar('get','/api/v1/productos/A%2FB')
    respuesta({producto});expect((await productos.crearProducto(producto)).Destacado).toBe(true);comprobar('post','/api/v1/productos',productos.adaptarHaciaApi(producto))
    respuesta({producto});await productos.editarProducto('A/B',producto);comprobar('put','/api/v1/productos/A%2FB',productos.adaptarHaciaApi(producto))
    await productos.eliminarProductoApi('A/B');comprobar('delete','/api/v1/productos/A%2FB')
  })
})
describe('Matías · API de login, categorías, compras y reportes',()=>{
  it('login y registro omiten teléfono opcional vacío',async()=>{
    respuesta({accessToken:'t'});expect(await auth.login('a@gmail.com','clave')).toEqual({accessToken:'t'});comprobar('post','/api/v1/auth/login',{email:'a@gmail.com',password:'clave'})
    await auth.registrar({nombre:'Ana',telefono:'',email:'a@gmail.com',password:'clave'});comprobar('post','/api/v1/auth/register',{nombre:'Ana',email:'a@gmail.com',password:'clave'})
  })
  it('categorías usan GET, POST, PUT y DELETE',async()=>{
    await categorias.listarCategorias();comprobar('get','/api/v1/categorias')
    await categorias.crearCategoria('Pintura');comprobar('post','/api/v1/categorias',{nombre:'Pintura'})
    await categorias.renombrarCategoria(3,'Barniz');comprobar('put','/api/v1/categorias/3',{nombre:'Barniz'})
    await categorias.eliminarCategoria(3);comprobar('delete','/api/v1/categorias/3')
  })
  it('compras adaptan fecha y filtran gestión',async()=>{
    const c={id:3,fecha:'2026-12-16T12:00:00Z',estado:'recibido'}
    respuesta([c]);expect((await compras.listarCompras())[0].fecha).toBe(new Date(c.fecha).toLocaleDateString('es-CL'));comprobar('get','/api/v1/compras')
    respuesta(c);await compras.obtenerCompra(3);comprobar('get','/api/v1/compras/3')
    respuesta([c]);await compras.listarGestion('recibido');comprobar('get','/api/v1/compras/gestion',undefined,{estado:'recibido'})
    respuesta(c);await compras.cambiarEstadoCompra(3,'en_preparacion');comprobar('patch','/api/v1/compras/3/estado',{estado:'en_preparacion'})
    respuesta([c]);await compras.listarComprasDeUsuario(4);comprobar('get','/api/v1/compras/usuario/4')
    await compras.obtenerCobertura();comprobar('get','/api/v1/compras/cobertura')
  })
  it('reportes transmiten fechas, agrupación y límite',async()=>{
    await reportes.masVendidos(10);comprobar('get','/api/v1/reportes/mas-vendidos',undefined,{limite:10})
    await reportes.comprasPorCliente();comprobar('get','/api/v1/reportes/compras-por-cliente')
    await reportes.ventasPorPeriodo('2026-01-01','2026-12-31','day');comprobar('get','/api/v1/reportes/ventas',undefined,{desde:'2026-01-01',hasta:'2026-12-31',agrupar:'day'})
    await reportes.productosCriticos();comprobar('get','/api/v1/reportes/criticos')
  })
})
describe('Isahac · API de carrito, crédito, usuarios y vistos',()=>{
  it('carrito codifica código y cambia cantidad/envío',async()=>{
    await carrito.listarCarrito();comprobar('get','/api/v1/carrito')
    await carrito.agregarAlCarrito('A/B',2);comprobar('post','/api/v1/carrito/items',{codigo:'A/B',cantidad:2})
    await carrito.agregarAlCarrito('A/B',2,'retiro');comprobar('post','/api/v1/carrito/items',{codigo:'A/B',cantidad:2,metodo_envio:'retiro'})
    await carrito.cambiarCantidadCarrito('A/B',3);comprobar('patch','/api/v1/carrito/items/A%2FB',{cantidad:3})
    await carrito.cambiarEnvioCarrito('A/B','despacho');comprobar('patch','/api/v1/carrito/items/A%2FB/envio',{metodo_envio:'despacho'})
    await carrito.quitarDelCarrito('A/B');comprobar('delete','/api/v1/carrito/items/A%2FB')
  })
  it('finalizar compra con crédito, consultar y registrar pago',async()=>{
    respuesta({compra:{id:2,fecha:'2026-12-16T12:00:00Z'}})
    expect((await compras.finalizarCompraApi({forma_pago:'cuenta_corriente'})).id).toBe(2);comprobar('post','/api/v1/compras',{forma_pago:'cuenta_corriente'})
    await cuenta.miCuenta();comprobar('get','/api/v1/cuenta-corriente/mi')
    await cuenta.listarCuentas();comprobar('get','/api/v1/cuenta-corriente')
    await cuenta.actualizarCuenta(7,true,10000);comprobar('patch','/api/v1/cuenta-corriente/7',{habilitado:true,limite_credito:10000})
    await cuenta.registrarPago(7);comprobar('post','/api/v1/cuenta-corriente/7/pago')
  })
  it('usuarios utiliza CRUD y extrae usuario creado/actualizado',async()=>{
    const u={id:4,nombre:'Ana'}
    await usuarios.listarUsuarios();comprobar('get','/api/v1/usuarios')
    respuesta({usuario:u});expect(await usuarios.crearUsuario({nombre:'Ana'})).toEqual(u);comprobar('post','/api/v1/usuarios',{nombre:'Ana'})
    respuesta({usuario:u});expect(await usuarios.editarUsuario(4,{nombre:'Ana'})).toEqual(u);comprobar('put','/api/v1/usuarios/4',{nombre:'Ana'})
    await usuarios.eliminarUsuario(4);comprobar('delete','/api/v1/usuarios/4')
  })
  it('vistos consulta y registra el producto',async()=>{
    await vistos.listarVistos();comprobar('get','/api/v1/vistos')
    await vistos.registrarVistoApi('A/B');comprobar('post','/api/v1/vistos/A%2FB')
  })
})
