import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import ContactoPage from '../pages/ContactoPage'
import NavBar from '../components/organisms/NavBar'
import { enviarMensaje } from '../api/contactoApi'
import { filterProducts, validarRangoPrecio, procesarCatalogo } from '../Service/ValidacionesFiltro'
import { adaptarDesdeApi, adaptarHaciaApi } from '../api/productosApi'

vi.mock('../components/organisms/MapaSerena', () => ({default: () => <div>Mapa de prueba</div>}))
vi.mock('../data/UsuarioContext', () => ({useUsuario: () => ({usuario: null})}))
vi.mock('../api/contactoApi', () => ({enviarMensaje: vi.fn()}))

beforeEach(() => vi.resetAllMocks())
function montar() { render(<MemoryRouter><ContactoPage/></MemoryRouter>) }
function completar(datos) {
  for (const [label,value] of Object.entries(datos)) fireEvent.change(screen.getByLabelText(label), {target:{value}})
}
const valido = {'Nombre':' Ana Pérez ','Correo electrónico':'ana@gmail.com','Mensaje':' Necesito un taladro. '}
const enviar = () => fireEvent.click(screen.getByRole('button',{name:'Enviar mensaje'}))
describe('Juan · formulario de contacto', () => {
  it('campos vacíos muestran tres errores y no llaman a la API', () => {
    montar(); enviar()
    expect(screen.getByText('El nombre debe tener al menos 3 caracteres')).toBeInTheDocument()
    expect(screen.getByText('Ingresa un correo electrónico válido')).toBeInTheDocument()
    expect(screen.getByText('El mensaje debe tener al menos 10 caracteres')).toBeInTheDocument()
    expect(enviarMensaje).not.toHaveBeenCalled()
  })
  it('correo inválido no envía aunque los demás campos sean válidos', () => {
    montar(); completar({...valido,'Correo electrónico':'mal'}); enviar()
    expect(screen.getByText('Ingresa un correo electrónico válido')).toBeInTheDocument()
    expect(enviarMensaje).not.toHaveBeenCalled()
  })
  it('envía datos limpios, muestra éxito y vacía el formulario', async () => {
    enviarMensaje.mockResolvedValue({mensaje:'Mensaje recibido'})
    montar(); completar(valido); enviar()
    expect(await screen.findByRole('status')).toHaveTextContent('Mensaje recibido')
    expect(enviarMensaje).toHaveBeenCalledWith({nombre:'Ana Pérez',email:'ana@gmail.com',mensaje:'Necesito un taladro.'})
    expect(screen.getByLabelText('Nombre')).toHaveValue('')
  })
  it('error de la API se informa y conserva campos', async () => {
    enviarMensaje.mockRejectedValue({response:{data:{error:'Demasiados mensajes'}}})
    montar(); completar(valido); enviar()
    expect(await screen.findByRole('status')).toHaveTextContent('Demasiados mensajes')
    expect(screen.getByLabelText('Mensaje')).toHaveValue(valido.Mensaje)
    expect(screen.getByRole('button',{name:'Enviar mensaje'})).toBeEnabled()
  })
  it('desactiva el botón mientras espera respuesta', async () => {
    let resolver
    enviarMensaje.mockReturnValue(new Promise(r=>{resolver=r}))
    montar(); completar(valido); enviar()
    expect(screen.getByRole('button',{name:'Enviando...'})).toBeDisabled()
    resolver({mensaje:'Enviado'})
    expect(await screen.findByRole('status')).toHaveTextContent('Enviado')
  })
})
describe('Juan · navegación y catálogo', () => {
  it('el menú móvil alterna aria-expanded y la clase show', () => {
    render(<MemoryRouter><NavBar/></MemoryRouter>)
    const boton=screen.getByRole('button',{name:'Abrir menú'})
    expect(boton).toHaveAttribute('aria-expanded','false')
    fireEvent.click(boton)
    expect(boton).toHaveAttribute('aria-expanded','true')
    expect(screen.getByRole('navigation')).toHaveClass('show')
    fireEvent.click(within(screen.getByRole('navigation')).getByRole('link',{name:'Catálogo'}))
    expect(boton).toHaveAttribute('aria-expanded','false')
  })
  const productos=[
    {'Código':'P1','Nombre del producto':'Taladro eléctrico','Categoría':'Herramientas','P. Venta (CLP)':'1000'},
    {'Código':'P2','Nombre del producto':'Pintura','Categoría':'Pintura','P. Venta (CLP)':'2000'},
    {'Código':'P3','Nombre del producto':'Taladro manual','Categoría':'Herramientas','P. Venta (CLP)':'mal'},
  ]
  it('busca sin acentos ni mayúsculas, combina categoría y rango', () => {
    expect(filterProducts(productos,{categorias:['Herramientas'],precioMin:'1000',precioMax:'1500'},'ELECTRICO')).toEqual([productos[0]])
  })
  it.each([['-1','100'],['1.5','100'],['100','20'],['','abc']])('rango inválido %s - %s', (min,max)=>{
    expect(validarRangoPrecio(min,max).valido).toBe(false)
    expect(filterProducts(productos,{precioMin:min,precioMax:max})).toEqual([])
  })
  it('procesa opciones de categoría sin duplicados y descarta precio inválido', () => {
    const r=procesarCatalogo(productos,{precioMin:'',precioMax:''},'')
    expect(r.categoriasDisponibles).toEqual(['Herramientas','Pintura'])
    expect(r.productosFiltrados).toEqual(productos.slice(0,2))
  })
  it('adapta producto y conserva destacado, stock y campos numéricos', () => {
    const original={codigo:'P1',nombre:'Taladro',categoria:'Herramientas',precio_compra:500,precio_venta:1000,stock:3,stock_minimo:3,destacado:true}
    const vista=adaptarDesdeApi(original)
    expect(vista).toMatchObject({'Stock':'3','Destacado':true,'P. Venta (CLP)':'1000'})
    expect(adaptarHaciaApi(vista)).toMatchObject(original)
  })
})
