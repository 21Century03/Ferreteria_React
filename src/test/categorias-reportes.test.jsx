import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, within, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import CategoriasPage from '../pages/CategoriasPage'
import ReportesPage from '../pages/ReportesPage'
import InventarioBajoPage from '../pages/InventarioBajoPage'
import * as categorias from '../api/categoriasApi'
import * as reportes from '../api/reportesApi'

const recargar=vi.hoisted(()=>vi.fn())
vi.mock('../data/CopiaInventario',()=>({useInventario:()=>({recargarProductos:recargar})}))
vi.mock('../data/UsuarioContext',()=>({useUsuario:()=>({usuario:{rol:'Administrador'}})}))
vi.mock('../api/categoriasApi',()=>({listarCategorias:vi.fn(),crearCategoria:vi.fn(),renombrarCategoria:vi.fn(),eliminarCategoria:vi.fn()}))
vi.mock('../api/reportesApi',()=>({masVendidos:vi.fn(),comprasPorCliente:vi.fn(),productosCriticos:vi.fn(),ventasPorPeriodo:vi.fn()}))
const montar=c=>render(<MemoryRouter>{c}</MemoryRouter>)
const base=[{id:1,nombre:'Herramientas',productos:2},{id:2,nombre:'Pintura',productos:0}]
beforeEach(()=>{
  vi.resetAllMocks()
  categorias.listarCategorias.mockResolvedValue(base)
  reportes.masVendidos.mockResolvedValue([{codigo:'P1',nombre:'Martillo',unidades:3,monto:3000}])
  reportes.comprasPorCliente.mockResolvedValue([{id:2,nombre:'Ana',email:'ana@gmail.com',compras:1,total:1190}])
  reportes.productosCriticos.mockResolvedValue([{codigo:'P1',nombre:'Martillo',categoria:'Herramientas',stock:2,stock_minimo:3}])
  reportes.ventasPorPeriodo.mockResolvedValue([{periodo:'2026-12-16',compras:1,total:1190}])
})
afterEach(()=>vi.restoreAllMocks())
describe('Matías · interfaz categorías',()=>{
  it('lista categorías y bloquea eliminar si tiene productos',async()=>{
    montar(<CategoriasPage/>)
    const input=await screen.findByLabelText('Nombre de la categoría Herramientas')
    const fila=input.closest('tr')
    expect(within(fila).getByRole('button',{name:'Eliminar'})).toBeDisabled()
    expect(within(fila).getByRole('button',{name:'Guardar'})).toBeDisabled()
  })
  it('creación valida longitud y envía nombre limpio',async()=>{
    montar(<CategoriasPage/>)
    await screen.findByLabelText('Nombre de la categoría Herramientas')
    const input=screen.getByLabelText('Nombre de la nueva categoría')
    const btn=screen.getByRole('button',{name:'Crear categoría'})
    fireEvent.change(input,{target:{value:'x'}});fireEvent.click(btn)
    expect(screen.getByRole('status')).toHaveTextContent('El nombre debe tener al menos 2 caracteres')
    expect(categorias.crearCategoria).not.toHaveBeenCalled()
    fireEvent.change(input,{target:{value:' Barnices '}});fireEvent.click(btn)
    await waitFor(()=>expect(screen.getByRole('status')).toHaveTextContent('Categoría creada'))
    expect(categorias.crearCategoria).toHaveBeenCalledWith('Barnices')
  })
  it('renombra y recarga inventario',async()=>{
    montar(<CategoriasPage/>)
    const input=await screen.findByLabelText('Nombre de la categoría Herramientas')
    fireEvent.change(input,{target:{value:'Materiales'}})
    fireEvent.click(within(input.closest('tr')).getByRole('button',{name:'Guardar'}))
    expect(await screen.findByRole('status')).toHaveTextContent('Categoría actualizada')
    expect(categorias.renombrarCategoria).toHaveBeenCalledWith(1,'Materiales')
    await waitFor(()=>expect(recargar).toHaveBeenCalled())
  })
  it('eliminar requiere confirmación',async()=>{
    const confirm=vi.spyOn(window,'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true)
    montar(<CategoriasPage/>)
    const input=await screen.findByLabelText('Nombre de la categoría Pintura')
    const btn=within(input.closest('tr')).getByRole('button',{name:'Eliminar'})
    fireEvent.click(btn);expect(categorias.eliminarCategoria).not.toHaveBeenCalled()
    fireEvent.click(btn);expect(await screen.findByRole('status')).toHaveTextContent('Categoría eliminada')
    expect(categorias.eliminarCategoria).toHaveBeenCalledWith(2)
    expect(confirm).toHaveBeenCalledTimes(2)
  })
})
describe('Matías · reportes y stock crítico',()=>{
  it('muestra datos y cambia agrupación a día',async()=>{
    montar(<ReportesPage/>)
    expect(await screen.findByText('Ana')).toBeInTheDocument()
    expect(screen.getByRole('link',{name:'Ver compras'})).toHaveAttribute('href','/administrador/usuarios/2/compras')
    expect(screen.getByText('2026-12')).toBeInTheDocument()
    fireEvent.change(screen.getByRole('combobox'),{target:{value:'day'}})
    expect(await screen.findByText('2026-12-16')).toBeInTheDocument()
    expect(reportes.ventasPorPeriodo).toHaveBeenLastCalledWith(expect.any(String),expect.any(String),'day')
  })
  it('muestra mensaje del servidor cuando fallan reportes',async()=>{
    reportes.ventasPorPeriodo.mockRejectedValue(new Error('No disponible'))
    montar(<ReportesPage/>)
    expect(await screen.findByText('No disponible')).toBeInTheDocument()
  })
  it('críticos muestra stock y actualiza lista',async()=>{
    montar(<InventarioBajoPage/>)
    expect(await screen.findByText('Quedan 2 (mínimo 3)')).toBeInTheDocument()
    reportes.productosCriticos.mockResolvedValue([])
    fireEvent.click(screen.getByRole('button',{name:'Actualizar'}))
    expect(await screen.findByText('Todo en orden.')).toBeInTheDocument()
  })
})
