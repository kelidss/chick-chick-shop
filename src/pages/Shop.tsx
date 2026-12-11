import { useMemo, useState } from 'react'
import { categories, categoryCovers, img, products, type Category } from '../data'
import { Breadcrumbs, Icon, ProductGrid } from '../components'
import { navigate, normalizeText, type Route } from '../store'

const categoryTexts: Record<string, string> = {
  Vestidos: 'Do dia a dia às noites especiais, com caimento que abraça.',
  Blusas: 'Leveza, bordados e o básico perfeito para combinar com tudo.',
  Saias: 'Plissados, godês e movimento em cada passo.',
  'Calças e Macaquinhos': 'Conforto com presença, do linho à alfaiataria.',
  Alfaiataria: 'Casacos e jaquetas que atravessam estações.',
  Acessórios: 'O detalhe que completa o look.',
}

const sortOptions = [
  { value: 'relevancia', label: 'Mais relevantes' },
  { value: 'novidades', label: 'Novidades' },
  { value: 'menor', label: 'Menor preço' },
  { value: 'maior', label: 'Maior preço' },
  { value: 'vendidos', label: 'Mais vendidos' },
]
const allSizes = ['PP', 'P', 'M', 'G', 'GG', '36', '38', '40', '42', '44', 'Único']
const allColors = [...new Map(products.flatMap((product) => product.colors).map((color) => [color.name, color])).values()]
const priceRanges = [
  { value: 'ate-250', label: 'Até R$ 250', test: (price: number) => price <= 250 },
  { value: '250-500', label: 'R$ 250 a R$ 500', test: (price: number) => price > 250 && price <= 500 },
  { value: 'acima-500', label: 'Acima de R$ 500', test: (price: number) => price > 500 },
]

export function Shop({ route }: { route: Route }) {
  const { params } = route
  const category = params.get('categoria')
  const search = params.get('busca') ?? ''
  const promo = params.get('promo') === '1'
  const sort = params.get('ordem') ?? 'relevancia'
  const [sizes, setSizes] = useState<string[]>([])
  const [colors, setColors] = useState<string[]>([])
  const [price, setPrice] = useState<string | null>(null)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value); else next.delete(key)
    navigate(`/loja${next.toString() ? `?${next}` : ''}`)
  }
  const toggle = (list: string[], value: string, set: (list: string[]) => void) => set(list.includes(value) ? list.filter((item) => item !== value) : [...list, value])
  const clearAll = () => { setSizes([]); setColors([]); setPrice(null); navigate('/loja') }

  const items = useMemo(() => {
    const term = normalizeText(search)
    const range = priceRanges.find((item) => item.value === price)
    const filtered = products.filter((product) =>
      (!category || product.category === category) &&
      (!promo || Boolean(product.oldPrice)) &&
      (!term || normalizeText(`${product.name} ${product.category} ${product.description}`).includes(term)) &&
      (!sizes.length || product.sizes.some((size) => sizes.includes(size) && !product.soldOut?.includes(size))) &&
      (!colors.length || product.colors.some((color) => colors.includes(color.name))) &&
      (!range || range.test(product.price)))
    const sorters: Record<string, (a: typeof products[number], b: typeof products[number]) => number> = {
      novidades: (a, b) => b.createdAt - a.createdAt,
      menor: (a, b) => a.price - b.price,
      maior: (a, b) => b.price - a.price,
      vendidos: (a, b) => b.sales - a.sales,
    }
    return sorters[sort] ? filtered.sort(sorters[sort]) : filtered
  }, [category, promo, search, sizes, colors, price, sort])

  const title = search ? `Busca: “${search}”` : promo ? 'Promoções' : category ?? (sort === 'novidades' ? 'Novidades' : 'Todos os produtos')
  const activeFilters = sizes.length + colors.length + (price ? 1 : 0)

  const filters = <>
    <div className="filter-group">
      <h4>Categorias</h4>
      <button className={!category ? 'active' : ''} onClick={() => setParam('categoria', null)}>Todas</button>
      {categories.map((item) => <button key={item} className={category === item ? 'active' : ''} onClick={() => setParam('categoria', item)}>{item}</button>)}
    </div>
    <div className="filter-group">
      <h4>Tamanho</h4>
      <div className="size-filter">{allSizes.map((size) => <button key={size} className={sizes.includes(size) ? 'active' : ''} onClick={() => toggle(sizes, size, setSizes)}>{size}</button>)}</div>
    </div>
    <div className="filter-group">
      <h4>Cor</h4>
      <div className="color-filter">{allColors.map((color) => <button key={color.name} className={colors.includes(color.name) ? 'active' : ''} onClick={() => toggle(colors, color.name, setColors)}><i style={{ background: color.hex }} />{color.name}</button>)}</div>
    </div>
    <div className="filter-group">
      <h4>Preço</h4>
      {priceRanges.map((range) => <label key={range.value} className="radio"><input type="radio" name="price" checked={price === range.value} onChange={() => setPrice(range.value)} /><span />{range.label}</label>)}
      {price && <button className="link-button" onClick={() => setPrice(null)}>Limpar preço</button>}
    </div>
  </>

  const bannerPhoto = search ? null : category ? categoryCovers[category as Category] : promo ? '1764265148862-7ee72a4fb367' : sort === 'novidades' ? '1791300997512-d222760c2721' : '1791215182523-8abac6b5318a'
  const subtitle = category ? categoryTexts[category] : promo ? 'Peças queridas com preço especial, por tempo limitado.' : 'Peças atemporais para todas as suas fases.'

  return <div className="page shop">
    {bannerPhoto ? <header className="shop-hero" key={title}>
      <div className="shop-hero-media"><img src={img(bannerPhoto, 1600)} alt="" /></div>
      <div className="shop-hero-content">
        <Breadcrumbs items={[{ label: 'Loja', href: '#/loja' }, ...(category ? [{ label: category }] : [])]} />
        <h1>{[...title].map((char, i) => <span key={i} style={{ animationDelay: `${0.25 + i * 0.035}s` }}>{char === ' ' ? ' ' : char}</span>)}</h1>
        <p>{subtitle}</p>
        <small>{items.length} {items.length === 1 ? 'peça' : 'peças'}</small>
      </div>
    </header> : <>
      <Breadcrumbs items={[{ label: 'Loja', href: '#/loja' }]} />
      <header className="page-title">
        <h1>{title}</h1>
        <p className="muted">{items.length} {items.length === 1 ? 'peça encontrada' : 'peças encontradas'}</p>
      </header>
    </>}

    <div className="shop-toolbar">
      <button className="ghost-button small mobile-only" onClick={() => setFiltersOpen(true)}><Icon name="filter" size={17} /> Filtrar {activeFilters > 0 && `(${activeFilters})`}</button>
      <div className="chips desktop-only">
        {(sizes.length > 0 || colors.length > 0 || price || category || promo || search) && <>
          {[...sizes, ...colors].map((value) => <button key={value} className="chip" onClick={() => { setSizes(sizes.filter((item) => item !== value)); setColors(colors.filter((item) => item !== value)) }}>{value} <Icon name="close" size={13} /></button>)}
          {price && <button className="chip" onClick={() => setPrice(null)}>{priceRanges.find((item) => item.value === price)?.label} <Icon name="close" size={13} /></button>}
          {search && <button className="chip" onClick={() => setParam('busca', null)}>“{search}” <Icon name="close" size={13} /></button>}
          {promo && <button className="chip" onClick={() => setParam('promo', null)}>Promoções <Icon name="close" size={13} /></button>}
          <button className="link-button" onClick={clearAll}>Limpar tudo</button>
        </>}
      </div>
      <label className="select">
        <span className="desktop-only">Ordenar por</span>
        <select value={sort} onChange={(event) => setParam('ordem', event.target.value)}>{sortOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
        <Icon name="chevron" size={16} />
      </label>
    </div>

    <div className="shop-layout">
      <aside className="filters desktop-only">{filters}</aside>
      <div>
        {items.length ? <ProductGrid items={items} columns={3} /> : <div className="empty-block">
          <span><Icon name="search" size={28} /></span>
          <h3>Nenhuma peça encontrada</h3>
          <p>Tente remover alguns filtros ou buscar por outro termo.</p>
          <button className="primary-button" onClick={clearAll}>Ver todos os produtos</button>
        </div>}
      </div>
    </div>

    {filtersOpen && <div className="overlay" onClick={() => setFiltersOpen(false)}>
      <aside className="mobile-drawer filters-drawer" onClick={(event) => event.stopPropagation()} aria-label="Filtros">
        <div className="drawer-head"><h2>Filtrar</h2><button className="icon-button" onClick={() => setFiltersOpen(false)} aria-label="Fechar filtros"><Icon name="close" /></button></div>
        <div className="filters">{filters}</div>
        <div className="drawer-actions">
          <button className="ghost-button" onClick={clearAll}>Limpar</button>
          <button className="primary-button" onClick={() => setFiltersOpen(false)}>Ver {items.length} peças</button>
        </div>
      </aside>
    </div>}
  </div>
}
