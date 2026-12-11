import { useEffect } from 'react'
import './App.css'
import { findProduct } from './data'
import { CartDrawer, Footer, Header, Icon, Toast } from './components'
import { StoreProvider, useRoute, useStore } from './store'
import { Home } from './pages/Home'
import { Shop } from './pages/Shop'
import { ProductPage } from './pages/ProductPage'
import { Checkout, OrderSuccess } from './pages/Checkout'
import { Favorites, InfoPage } from './pages/Info'
import { Intro, useParallax, useRevealObserver } from './motion'

const titles: Record<string, string> = { loja: 'Loja', favoritos: 'Favoritos', checkout: 'Finalizar compra', pedido: 'Pedido confirmado', sobre: 'Nossa história', trocas: 'Trocas e devoluções', medidas: 'Guia de medidas', atendimento: 'Atendimento' }

function Shell() {
  const route = useRoute()
  const [page = '', id = ''] = route.path
  const { setCartOpen } = useStore()
  useRevealObserver()
  useParallax()

  useEffect(() => {
    setCartOpen(false)
    const name = page === 'produto' ? findProduct(id)?.name : titles[page]
    document.title = name ? `${name} | Selena` : 'Selena | Moda feminina'
  }, [page, id, setCartOpen])

  if (page === 'checkout') return <><Checkout /><Toast /></>
  const isHome = !page

  let content
  if (page === 'loja') content = <Shop route={route} />
  else if (page === 'produto') content = <ProductPage slug={id} />
  else if (page === 'favoritos') content = <Favorites />
  else if (page === 'pedido') content = <OrderSuccess number={id} />
  else if (['sobre', 'trocas', 'medidas', 'atendimento'].includes(page)) content = <InfoPage page={page} />
  else content = <Home />

  return <>
    <Intro />
    <Header overlay={isHome} />
    <main key={`${page}/${id}`} className={isHome ? 'is-home' : ''}>{content}</main>
    <Footer />
    <CartDrawer />
    <Toast />
    <a className="whatsapp-float" href="#/atendimento" aria-label="Fale com a gente"><Icon name="whatsapp" size={26} /></a>
  </>
}

export default function App() {
  return <StoreProvider><Shell /></StoreProvider>
}
