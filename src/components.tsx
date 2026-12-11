import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { categories, img, products, type Product } from './data'
import { formatPrice, FREE_SHIPPING, navigate, normalizeText, useStore } from './store'

/* ---------- Ícones ---------- */
export type IconName = 'search' | 'heart' | 'heartFilled' | 'bag' | 'menu' | 'close' | 'truck' | 'card' | 'swap' | 'chat' | 'arrow' | 'arrowLeft' | 'plus' | 'minus' | 'chevron' | 'filter' | 'ruler' | 'check' | 'lock' | 'whatsapp' | 'trash' | 'user' | 'gift' | 'moon'

export function Icon({ name, size }: { name: IconName; size?: number }) {
  const paths: Record<IconName, ReactNode> = {
    search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></>,
    heart: <path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z" />,
    heartFilled: <path fill="currentColor" d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20Z" />,
    bag: <><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></>,
    menu: <path d="M4 7h16M4 12h16M4 17h10" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    truck: <><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.6" /><circle cx="17" cy="17.5" r="1.6" /></>,
    card: <><rect x="3" y="6" width="18" height="12" rx="2" /><path d="M3 10h18M7 14.5h3" /></>,
    swap: <path d="M7 4 4 7l3 3M4 7h12a4 4 0 0 1 4 4M17 20l3-3-3-3M20 17H8a4 4 0 0 1-4-4" />,
    chat: <path d="M5 5h14v10H9l-4 4V5Z" />,
    arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
    arrowLeft: <path d="M19 12H5m5-5-5 5 5 5" />,
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    chevron: <path d="m6 9 6 6 6-6" />,
    filter: <path d="M4 6h16M7 12h10M10 18h4" />,
    ruler: <><rect x="2.5" y="8" width="19" height="8" rx="1" /><path d="M6 8v3M9.5 8v4M13 8v3M16.5 8v4" /></>,
    check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
    lock: <><rect x="5" y="10.5" width="14" height="9.5" rx="2" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></>,
    whatsapp: <><path d="M4.5 19.5 5.6 16A7.8 7.8 0 1 1 8.4 18.6l-3.9.9Z" /><path d="M9.3 9.2c.2 2.6 2.6 5 5.4 5.4l1-1.2-1.6-.9-.7.6c-.9-.4-1.9-1.4-2.3-2.3l.6-.7-.9-1.6-1.5.7Z" /></>,
    trash: <path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" />,
    user: <><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /></>,
    gift: <><rect x="4" y="9" width="16" height="11" rx="1" /><path d="M4 13h16M12 9v11M12 9S10.5 4.5 8 5.5 9.5 9 12 9Zm0 0s1.5-4.5 4-3.5S14.5 9 12 9Z" /></>,
    moon: <path fill="currentColor" stroke="none" d="M15.5 3.5a8.5 8.5 0 1 0 5 15.4A9.5 9.5 0 0 1 15.5 3.5Z" />,
  }
  return <svg className="icon" style={size ? { width: size, height: size } : undefined} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

export function Logo({ light = false }: { light?: boolean }) {
  return <a className={`brand ${light ? 'light' : ''}`} href="#/" aria-label="Selena, página inicial">
    <span className="brand-moon"><Icon name="moon" /></span>SELENA
  </a>
}

export const discount = (product: Product) => product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0
export const installment = (price: number) => `6x de ${formatPrice(price / 6)} sem juros`

/* ---------- Barra de avisos ---------- */
const notices = ['Frete grátis nas compras acima de R$ 499', 'Parcele em até 6x sem juros', '5% de desconto no Pix', 'Primeira troca por nossa conta']

function Announcement() {
  const [index, setIndex] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setIndex((current) => (current + 1) % notices.length), 4000)
    return () => clearInterval(timer)
  }, [])
  return <div className="announcement" aria-live="polite">
    <div className="announcement-desktop">{notices.slice(0, 3).map((notice, i) => <span key={notice}>{i > 0 && <i>✦</i>}{notice}</span>)}</div>
    <div className="announcement-mobile" key={index}>{notices[index]}</div>
  </div>
}

/* ---------- Cabeçalho ---------- */
const navLinks = [
  { label: 'Novidades', href: '#/loja?ordem=novidades' },
  ...categories.map((category) => ({ label: category === 'Calças e Macaquinhos' ? 'Calças' : category, href: `#/loja?categoria=${encodeURIComponent(category)}` })),
  { label: 'Promoções', href: '#/loja?promo=1', highlight: true },
]

function SearchBox({ onDone }: { onDone?: () => void }) {
  const [query, setQuery] = useState('')
  const [focused, setFocused] = useState(false)
  const results = useMemo(() => {
    const term = normalizeText(query)
    return term.length < 2 ? [] : products.filter((product) => normalizeText(`${product.name} ${product.category}`).includes(term)).slice(0, 5)
  }, [query])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!query.trim()) return
    navigate(`/loja?busca=${encodeURIComponent(query.trim())}`)
    setQuery(''); setFocused(false); onDone?.()
  }

  return <form className="search" onSubmit={submit} role="search">
    <Icon name="search" />
    <input value={query} onChange={(event) => setQuery(event.target.value)} onFocus={() => setFocused(true)} onBlur={() => setTimeout(() => setFocused(false), 150)} placeholder="O que você procura?" aria-label="Buscar produtos" />
    {focused && query.length >= 2 && <div className="search-results">
      {results.length ? results.map((product) => <a key={product.id} href={`#/produto/${product.slug}`} onClick={() => { setQuery(''); onDone?.() }}>
        <img src={img(product.photo, 120)} alt="" />
        <span><strong>{product.name}</strong>{formatPrice(product.price)}</span>
      </a>) : <p>Nenhuma peça encontrada.</p>}
      {results.length > 0 && <button type="submit">Ver todos os resultados <Icon name="arrow" size={16} /></button>}
    </div>}
  </form>
}

export function Header({ overlay = false }: { overlay?: boolean }) {
  const { cartCount, favorites, setCartOpen } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [bump, setBump] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Esconde o topo ao rolar para baixo e mostra ao rolar para cima.
  useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setScrolled(y > 30)
      setHidden(y > 400 && y > last)
      last = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Guarda a altura do topo para o conteúdo começar logo abaixo dele.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => document.documentElement.style.setProperty('--header-h', `${el.offsetHeight}px`))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // A sacola "pula" quando um item é adicionado.
  useEffect(() => {
    if (!cartCount) return
    setBump(true)
    const timer = setTimeout(() => setBump(false), 600)
    return () => clearTimeout(timer)
  }, [cartCount])
  useEffect(() => { document.body.style.overflow = menuOpen ? 'hidden' : '' }, [menuOpen])

  return <>
    <div ref={ref} className={`site-header ${scrolled ? 'scrolled' : ''} ${hidden && !menuOpen ? 'hidden' : ''} ${overlay && !scrolled ? 'on-hero' : ''}`}>
    <Announcement />
    <header>
      <div className="header-top">
        <div className="header-left">
          <button className="icon-button mobile-only" onClick={() => setMenuOpen(true)} aria-label="Abrir menu"><Icon name="menu" /></button>
          <div className="desktop-only"><SearchBox /></div>
        </div>
        <Logo />
        <div className="header-actions">
          <a className="icon-button desktop-only" href="#/atendimento" aria-label="Atendimento"><Icon name="user" /></a>
          <a className="icon-button" href="#/favoritos" aria-label="Favoritos"><Icon name="heart" />{favorites.length > 0 && <small>{favorites.length}</small>}</a>
          <button className={`icon-button ${bump ? 'bump' : ''}`} onClick={() => setCartOpen(true)} aria-label="Abrir sacola"><Icon name="bag" />{cartCount > 0 && <small key={cartCount}>{cartCount}</small>}</button>
        </div>
      </div>
      <nav className="main-nav desktop-only">
        {navLinks.map((link) => <a key={link.label} href={link.href} className={link.highlight ? 'highlight' : ''}>{link.label}</a>)}
      </nav>
    </header>
    </div>

    {menuOpen && <div className="overlay" onClick={() => setMenuOpen(false)}>
      <aside className="mobile-drawer" onClick={(event) => event.stopPropagation()} aria-label="Menu">
        <div className="drawer-head"><Logo /><button className="icon-button" onClick={() => setMenuOpen(false)} aria-label="Fechar menu"><Icon name="close" /></button></div>
        <SearchBox onDone={() => setMenuOpen(false)} />
        <nav className="drawer-nav" onClick={() => setMenuOpen(false)}>
          <a href="#/" style={{ animationDelay: '.08s' }}><small>00</small>Início</a>
          {navLinks.map((link, i) => <a key={link.label} href={link.href} className={link.highlight ? 'highlight' : ''} style={{ animationDelay: `${0.12 + i * 0.05}s` }}><small>{String(i + 1).padStart(2, '0')}</small>{link.label}</a>)}
        </nav>
        <div className="drawer-links" onClick={() => setMenuOpen(false)}>
          <a href="#/favoritos"><Icon name="heart" size={18} /> Favoritos</a>
          <a href="#/sobre"><Icon name="moon" size={18} /> A marca</a>
          <a href="#/trocas"><Icon name="swap" size={18} /> Trocas e devoluções</a>
          <a href="#/atendimento"><Icon name="chat" size={18} /> Atendimento</a>
        </div>
      </aside>
    </div>}
  </>
}

/* ---------- Card de produto ---------- */
export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { favorites, toggleFavorite, addToCart } = useStore()
  const isFavorite = favorites.includes(product.id)
  const available = product.sizes.filter((size) => !product.soldOut?.includes(size))
  const link = `#/produto/${product.slug}`

  return <article className="product-card" data-reveal style={{ transitionDelay: `${(index % 4) * 0.09}s` }}>
    <div className="product-image">
      <a href={link} aria-label={product.name}>
        <img src={img(product.photo, 700)} alt={product.name} loading="lazy" />
        <img className="hover-image" src={img(product.photo, 700, 1.7, 0.35)} alt="" loading="lazy" />
      </a>
      {product.tag && product.tag !== 'Lançamento' && <span className={`product-tag ${product.tag === 'Promo' ? 'sale' : ''}`}>{product.tag === 'Promo' ? `−${discount(product)}%` : product.tag}</span>}
      <button className={`favorite ${isFavorite ? 'selected' : ''}`} onClick={() => toggleFavorite(product.id)} aria-label={`${isFavorite ? 'Remover dos' : 'Adicionar aos'} favoritos: ${product.name}`}><Icon name={isFavorite ? 'heartFilled' : 'heart'} size={20} /></button>
      <div className="quick-add">
        <p>Adicionar <span>escolha o tamanho</span></p>
        <div>{product.sizes.map((size) => <button key={size} disabled={!available.includes(size)} onClick={() => addToCart(product, size, product.colors[0].name)}>{size}</button>)}</div>
      </div>
    </div>
    <a className="product-info" href={link}>
      <div className="product-info-top">
        <h3>{product.name}</h3>
        <div className="price-line">
          {product.oldPrice && <s>{formatPrice(product.oldPrice)}</s>}
          <strong>{formatPrice(product.price)}</strong>
        </div>
      </div>
      <div className="product-info-bottom">
        <span className="installments">{product.tag === 'Lançamento' && <em className="new-dot">Novo</em>}{product.category}</span>
        {product.colors.length > 1 && <span className="swatches">{product.colors.map((color) => <i key={color.name} style={{ background: color.hex }} title={color.name} />)}</span>}
      </div>
    </a>
  </article>
}

export function ProductGrid({ items, columns = 4 }: { items: Product[]; columns?: 3 | 4 }) {
  return <div className={`product-grid cols-${columns}`}>{items.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)}</div>
}

export function ProductRail({ items }: { items: Product[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState({ start: 0, size: 0.4 })
  const update = () => {
    const el = ref.current
    if (!el) return
    const size = el.clientWidth / el.scrollWidth
    setProgress({ size, start: (el.scrollLeft / el.scrollWidth) })
  }
  useEffect(() => {
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])
  const scroll = (direction: number) => ref.current?.scrollBy({ left: direction * ref.current.clientWidth * 0.75, behavior: 'smooth' })
  const atStart = progress.start < 0.01
  const atEnd = progress.start + progress.size > 0.99

  return <div className="rail">
    <div className="rail-track" ref={ref} onScroll={update}>{items.map((product, i) => <ProductCard key={product.id} product={product} index={i} />)}</div>
    <div className="rail-controls">
      <div className="rail-progress"><span style={{ width: `${progress.size * 100}%`, transform: `translateX(${(progress.start / progress.size) * 100}%)` }} /></div>
      <button className="rail-arrow" onClick={() => scroll(-1)} disabled={atStart} aria-label="Anterior"><Icon name="arrowLeft" /></button>
      <button className="rail-arrow" onClick={() => scroll(1)} disabled={atEnd} aria-label="Próximo"><Icon name="arrow" /></button>
    </div>
  </div>
}

/* ---------- Sacola ---------- */
export function QtyControl({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return <div className="qty">
    <button onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Diminuir quantidade"><Icon name="minus" size={14} /></button>
    <span>{value}</span>
    <button onClick={() => onChange(value + 1)} disabled={value >= 10} aria-label="Aumentar quantidade"><Icon name="plus" size={14} /></button>
  </div>
}

export function FreeShippingBar({ subtotal }: { subtotal: number }) {
  const missing = FREE_SHIPPING - subtotal
  return <div className="shipping-bar">
    <p>{missing > 0 ? <>Faltam <strong>{formatPrice(missing)}</strong> para o frete grátis</> : <><Icon name="check" size={16} /> Você ganhou <strong>frete grátis</strong></>}</p>
    <div><span style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING) * 100)}%` }} /></div>
  </div>
}

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, subtotal, cartCount, updateQty, removeFromCart } = useStore()
  useEffect(() => {
    if (!cartOpen) return
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setCartOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [cartOpen, setCartOpen])
  if (!cartOpen) return null

  return <div className="overlay" onClick={() => setCartOpen(false)}>
    <aside className="cart-drawer" onClick={(event) => event.stopPropagation()} aria-label="Sacola de compras">
      <div className="drawer-head">
        <h2>Sua sacola <span>{cartCount}</span></h2>
        <button className="icon-button" onClick={() => setCartOpen(false)} aria-label="Fechar sacola"><Icon name="close" /></button>
      </div>
      {cart.length ? <>
        <FreeShippingBar subtotal={subtotal} />
        <div className="cart-items">
          {cart.map((item) => <div className="cart-item" key={item.key}>
            <a href={`#/produto/${item.product.slug}`} onClick={() => setCartOpen(false)}><img src={img(item.product.photo, 200)} alt="" /></a>
            <div className="cart-item-info">
              <div className="cart-item-top">
                <h3>{item.product.name}</h3>
                <button className="icon-button small" onClick={() => removeFromCart(item.key)} aria-label={`Remover ${item.product.name}`}><Icon name="trash" size={17} /></button>
              </div>
              <p>{item.color} · Tam. {item.size}</p>
              <div className="cart-item-bottom">
                <QtyControl value={item.qty} onChange={(qty) => updateQty(item.key, qty)} />
                <strong>{formatPrice(item.product.price * item.qty)}</strong>
              </div>
            </div>
          </div>)}
        </div>
        <div className="cart-footer">
          <div className="summary-row total"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
          <p className="muted small">ou {installment(subtotal)} · frete e cupom no próximo passo</p>
          <a className="primary-button full" href="#/checkout" onClick={() => setCartOpen(false)}><Icon name="lock" size={17} /> Finalizar compra</a>
          <button className="link-button" onClick={() => setCartOpen(false)}>Continuar comprando</button>
        </div>
      </> : <div className="empty-block">
        <span><Icon name="bag" size={30} /></span>
        <h3>Sua sacola está vazia</h3>
        <p>Que tal conhecer os lançamentos da temporada?</p>
        <a className="primary-button" href="#/loja?ordem=novidades" onClick={() => setCartOpen(false)}>Ver lançamentos</a>
      </div>}
    </aside>
  </div>
}

/* ---------- Aviso flutuante ---------- */
export function Toast() {
  const { toast } = useStore()
  return toast ? <div className="toast" role="status">{toast}</div> : null
}

/* ---------- Newsletter ---------- */
export function Newsletter() {
  const { showToast } = useStore()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    setSent(true); setEmail('')
    showToast('Cadastro feito! Seu cupom é BEMVINDA ✦')
  }
  return <section className="newsletter">
    <div className="newsletter-orbit" aria-hidden="true"><span /><span /><i><Icon name="moon" size={22} /></i></div>
    <p className="eyebrow" data-reveal>Clube Selena</p>
    <h2 data-reveal className="reveal reveal-up">Ganhe <em>15% off</em><br />na primeira compra</h2>
    <p className="muted reveal reveal-up" data-reveal>Lançamentos, convites e ofertas exclusivas antes de todo mundo.</p>
    {sent ? <p className="newsletter-done"><Icon name="check" size={18} /> Use o cupom <strong>BEMVINDA</strong> no checkout.</p> : <form onSubmit={submit} className="reveal reveal-up" data-reveal>
      <input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Seu melhor e-mail" aria-label="E-mail" />
      <button type="submit" aria-label="Cadastrar">Quero participar <Icon name="arrow" size={18} /></button>
    </form>}
  </section>
}

/* ---------- Rodapé ---------- */
export function Footer() {
  return <footer>
    <div className="footer-grid">
      <div className="footer-brand">
        <Logo light />
        <p>Moda feminina para viver cada fase com leveza.</p>
        <div className="socials">
            <a href="#/atendimento" aria-label="WhatsApp"><Icon name="whatsapp" /></a>
        </div>
      </div>
      <div className="footer-col">
        <h4>Comprar</h4>
        <a href="#/loja?ordem=novidades">Novidades</a>
        {categories.slice(0, 4).map((category) => <a key={category} href={`#/loja?categoria=${encodeURIComponent(category)}`}>{category}</a>)}
        <a href="#/loja?promo=1">Promoções</a>
      </div>
      <div className="footer-col">
        <h4>Ajuda</h4>
        <a href="#/atendimento">Atendimento</a>
        <a href="#/trocas">Trocas e devoluções</a>
        <a href="#/medidas">Guia de medidas</a>
        <a href="#/atendimento">Perguntas frequentes</a>
      </div>
      <div className="footer-col">
        <h4>Selena</h4>
        <a href="#/sobre">Nossa história</a>
        <a href="#/favoritos">Meus favoritos</a>
        <span>Seg. a sex., 9h às 18h</span>
      </div>
    </div>
    <div className="footer-bottom">
      <div className="payments"><span>Pix</span><span>Visa</span><span>Master</span><span>Elo</span><span>Amex</span><span>Boleto</span></div>
      <p><Icon name="lock" size={14} /> Compra 100% segura · © 2027 Selena. Todos os direitos reservados.</p>
    </div>
    <div className="footer-wordmark" data-reveal aria-hidden="true">{[...'SELENA'].map((letter, i) => <span key={i} style={{ transitionDelay: `${i * 0.06}s` }}>{letter}</span>)}</div>
  </footer>
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return <nav className="breadcrumbs" aria-label="Você está em">
    <a href="#/">Início</a>
    {items.map((item) => <span key={item.label}><i>/</i>{item.href ? <a href={item.href}>{item.label}</a> : item.label}</span>)}
  </nav>
}
