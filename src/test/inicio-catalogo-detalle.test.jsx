import { describe,it,expect,vi,beforeEach } from 'vitest'
import { render,screen,fireEvent,within } from '@testing-library/react'
import { MemoryRouter,Routes,Route } from 'react-router-dom'
import InicioPage from '../pages/InicioPage'
import CatalogoPage from '../pages/CatalagoPag'
import ItemSolo from '../components/organisms/ItemSolo'
import MapaSerena from '../components/organisms/MapaSerena'
import { validarCompra, obtenerBajoStock } from '../Service/Funciones'
import { agregarVisto, filtrarPorCorreo, buscarProducto, crearCompra } from '../Service/FuncionesUsuario'

const mock=vi.hoisted(()=>({inventario:{productos:[],cargando:false,agregarProducto:vi.fn()},sesion:{usuario:{id:2},registrarVisto:vi.fn()}}))
vi.mock('../data/CopiaInventario',()=>({useInventario:()=>mock.inventario}))
vi.mock('../data/UsuarioContext',()=>({useUsuario:()=>mock.sesion}))
vi.mock('../data/ImgProductos',()=>({ImgProductos:{}}))
vi.mock('../data/imgCategoria',()=>({default:{}}))
// El componente MapaSerena es real, únicamente se sustituye el motor externo y los tiles.
vi.mock('react-leaflet',()=>({
  MapContainer:({children,center,zoom})=><div data-testid="mapa" data-center={center.join(',')} data-zoom={zoom}>{children}</div>,
  TileLayer:()=>null,Marker:({children})=><div>{children}</div>,Popup:({children})=><div>{children}</div>
}))
const uno={'Código':'P1','Nombre del producto':'Martillo','Categoría':'Herramientas','P. Venta (CLP)':'1000','Stock':'3','Stock mínimo':'3','Destacado':true}
const dos={'Código':'P2','Nombre del producto':'Pintura azul','Categoría':'Pintura','P. Venta (CLP)':'2000','Stock':'8','Stock mínimo':'2','Destacado':false}
beforeEach(()=>{vi.resetAllMocks();mock.inventario.productos=[uno,dos];mock.inventario.cargando=false;mock.sesion.usuario={id:2}})
const montar=c=>render(<MemoryRouter>{c}</MemoryRouter>)
describe('Juan · inicio y catálogo navegable',()=>{
  it('inicio muestra destacados y mapa configurado en La Serena',()=>{
    montar(<InicioPage/>)
    expect(screen.getByText('Productos destacados')).toBeInTheDocument()
    expect(screen.getByText('Martillo')).toBeInTheDocument()
    expect(screen.queryByText('Pintura azul')).not.toBeInTheDocument()
    expect(screen.getByTestId('mapa')).toHaveAttribute('data-center','-29.9027,-71.252')
  })
  it('filtro por categoría reduce tarjetas y precio inválido muestra error',()=>{
    montar(<CatalogoPage/>)
    expect(screen.getByText('Martillo')).toBeInTheDocument()
    expect(screen.getByText('Pintura azul')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button',{name:'Mostrar filtros'}))
    fireEvent.click(screen.getByLabelText('Pintura'))
    expect(screen.queryByText('Martillo')).not.toBeInTheDocument()
    expect(screen.getByText('Pintura azul')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Precio mínimo'),{target:{value:'-1'}})
    expect(screen.getByRole('alert')).toHaveTextContent('precio mínimo entero')
    expect(screen.getByRole('status')).toHaveTextContent('Corrige los valores')
  })
  it('detalle valida stock, método de envío y añade al carrito',async()=>{
    mock.inventario.agregarProducto.mockResolvedValue({ok:true})
    render(<MemoryRouter initialEntries={['/catalogo/P1']}><Routes><Route path="/catalogo/:codigo" element={<ItemSolo/>}/></Routes></MemoryRouter>)
    expect(mock.sesion.registrarVisto).toHaveBeenCalledWith('P1')
    const boton=screen.getByRole('button',{name:'Agregar al Carrito'})
    fireEvent.click(boton)
    expect(screen.getByText('Seleccione un método de envío')).toBeInTheDocument()
    fireEvent.change(screen.getByRole('combobox'),{target:{value:'retiro'}})
    fireEvent.change(screen.getByPlaceholderText('Ingresar la cantidad deseada'),{target:{value:'4'}})
    fireEvent.click(boton)
    expect(screen.getByText('Cantidad no válida o sin stock suficiente')).toBeInTheDocument()
    expect(mock.inventario.agregarProducto).not.toHaveBeenCalled()
    fireEvent.change(screen.getByPlaceholderText('Ingresar la cantidad deseada'),{target:{value:'3'}})
    fireEvent.click(boton)
    expect(await screen.findByText('Producto agregado al carrito')).toBeInTheDocument()
    expect(mock.inventario.agregarProducto).toHaveBeenCalledWith('P1',3,'retiro')
  })
  it('identifica stock crítico con igualdad al mínimo',()=>{
    expect(obtenerBajoStock([uno,dos])).toEqual([uno])
    expect(validarCompra(uno,1,'retiro')).toBe('')
  })
})
describe('Juan · historial de productos',()=>{
  it('deduplica por usuario y conserva máximo 20',()=>{
    const vistos=Array.from({length:20},(_,i)=>({correo:'a@gmail.com',codigo:i}))
    const resultado=agregarVisto(vistos,'a@gmail.com',3)
    expect(resultado).toHaveLength(20)
    expect(resultado[0]).toEqual({correo:'a@gmail.com',codigo:3})
    expect(resultado.filter(v=>v.codigo===3)).toHaveLength(1)
    expect(filtrarPorCorreo(resultado,'b@gmail.com')).toEqual([])
    expect(buscarProducto([uno,dos],'P2')).toEqual(dos)
  })
})
