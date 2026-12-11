import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { findProduct, productImages, products } from '../data'
import { Breadcrumbs, discount, Icon, installment, ProductRail, QtyControl } from '../components'
import { formatPrice, FREE_SHIPPING, useStore } from '../store'

export const sizeChart = [
  ['PP', '34', '80', '62', '88'],
  ['P', '36', '84', '66', '92'],
  ['M', '38–40', '90', '72', '98'],
  ['G', '42', '96', '78', '104'],
  ['GG', '44', '102', '84', '110'],
]

export function SizeTable() {
  return <table className="size-table">
    <thead><tr><th>Tamanho</th><th>Numeração</th><th>Busto (cm)</th><th>Cintura (cm)</th><th>Quadril (cm)</th></tr></thead>
    <tbody>{sizeChart.map((row) => <tr key={row[0]}>{row.map((cell, i) => <td key={i}>{cell}</td>)}</tr>)}</tbody>
  </table>
}

function Accordion({ title, children, open = false }: { title: string; children: ReactNode; open?: boolean }) {
  return <details className="accordion" open={open}>
    <summary>{title}<Icon name="plus" size={18} /></summary>
    <div>{children}</div>
  </details>
}

function ShippingCalculator({ price }: { price: number }) {
  const [cep, setCep] = useState('')
  const [result, setResult] = useState<{ name: string; days: string; price: number }[] | null>(null)
  const submit = (event: FormEvent) => {
    event.preventDefault()
    const region = Number(cep.replace(/\D/g, '')[0] ?? 0)
    const base = region <= 3 ? 19.9 : region <= 6 ? 27.9 : 34.9
    const free = price >= FREE_SHIPPING
    setResult([
      { name: 'Econômico', days: `${4 + region % 4} a ${7 + region % 4} dias úteis`, price: free ? 0 : base },
      { name: 'Expresso', days: `${1 + region % 3} a ${3 + region % 3} dias úteis`, price: base + 15 },
    ])
  }
  return <form className="shipping-calc" onSubmit={submit}>
    <label htmlFor="cep-produto"><Icon name="truck" size={18} /> Calcular frete e prazo</label>
    <div>
      <input id="cep-produto" inputMode="numeric" value={cep} onChange={(event) => setCep(event.target.value.replace(/\D/g, '').slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2'))} placeholder="00000-000" required pattern="\d{5}-\d{3}" />
      <button className="ghost-button small" type="submit">Calcular</button>
    </div>
    {result && <ul>{result.map((option) => <li key={option.name}><span>{option.name} · {option.days}</span><strong>{option.price === 0 ? 'Grátis' : formatPrice(option.price)}</strong></li>)}</ul>}
  </form>
}

export function ProductPage({ slug }: { slug: string }) {
  const product = findProduct(slug)
  const { addToCart, favorites, toggleFavorite } = useStore()
  const [image, setImage] = useState(0)
  // A página é remontada a cada produto (key no <main>), então o estado inicial basta.
  const [color, setColor] = useState(product?.colors[0].name ?? '')
  const [size, setSize] = useState(product?.sizes.length === 1 ? product.sizes[0] : '')
  const [qty, setQty] = useState(1)
  const [sizeError, setSizeError] = useState(false)
  const [guideOpen, setGuideOpen] = useState(false)
  const [zoom, setZoom] = useState<number | null>(null)

  // Navegação da foto ampliada pelo teclado.
  useEffect(() => {
    if (zoom === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setZoom(null)
      if (event.key === 'ArrowRight') setZoom((current) => current === null ? null : (current + 1) % 3)
      if (event.key === 'ArrowLeft') setZoom((current) => current === null ? null : (current + 2) % 3)
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [zoom])

  if (!product) return <div className="page empty-block">
    <h3>Produto não encontrado</h3>
    <p>Essa peça pode ter saído da coleção.</p>
    <a className="primary-button" href="#/loja">Ver a loja</a>
  </div>

  const images = productImages(product)
  const isFavorite = favorites.includes(product.id)
  const related = products.filter((item) => item.category === product.category && item.id !== product.id)
  const others = products.filter((item) => item.category !== product.category).sort((a, b) => b.sales - a.sales)
  const add = () => {
    if (!size) { setSizeError(true); return }
    addToCart(product, size, color, qty)
  }

  return <div className="page product-page">
    <Breadcrumbs items={[{ label: product.category, href: `#/loja?categoria=${encodeURIComponent(product.category)}` }, { label: product.name }]} />

    <div className="product-layout">
      <div className="gallery">
        <div className="gallery-track" onScroll={(event) => { const el = event.currentTarget; setImage(Math.round(el.scrollLeft / el.clientWidth)) }}>
          {images.map((src, i) => <button key={src} className={`gallery-item g${i}`} onClick={() => setZoom(i)} aria-label={`Ampliar foto ${i + 1}`} style={{ animationDelay: `${i * 0.12}s` }}>
            <img src={src} alt={i === 0 ? product.name : ''} />
            <span className="zoom-hint"><Icon name="plus" size={18} /></span>
          </button>)}
        </div>
        {product.tag && <span className={`product-tag ${product.tag === 'Promo' ? 'sale' : ''}`}>{product.tag === 'Promo' ? `−${discount(product)}%` : product.tag}</span>}
        <div className="gallery-dots">{images.map((src, i) => <span key={src} className={image === i ? 'active' : ''} />)}</div>
      </div>

      <div className="buy-box">
        <p className="eyebrow">{product.category}</p>
        <h1>{product.name}</h1>
        <div className="buy-price">
          {product.oldPrice && <s>{formatPrice(product.oldPrice)}</s>}
          <strong>{formatPrice(product.price)}</strong>
          {product.oldPrice && <span className="product-tag sale">-{discount(product)}%</span>}
        </div>
        <p className="muted">ou {installment(product.price)}</p>
        <p className="pix-price"><strong>{formatPrice(product.price * 0.95)}</strong> no Pix (5% off)</p>

        <div className="option">
          <p className="option-label">Cor: <strong>{color}</strong></p>
          <div className="color-options">{product.colors.map((item) => <button key={item.name} className={color === item.name ? 'active' : ''} onClick={() => setColor(item.name)} aria-label={item.name} title={item.name}><i style={{ background: item.hex }} /></button>)}</div>
        </div>

        <div className="option">
          <div className="option-label">
            <p>Tamanho{size && <>: <strong>{size}</strong></>}</p>
            <button className="link-button" onClick={() => setGuideOpen(true)}><Icon name="ruler" size={17} /> Guia de medidas</button>
          </div>
          <div className={`size-options ${sizeError ? 'error' : ''}`}>{product.sizes.map((item) => {
            const soldOut = product.soldOut?.includes(item)
            return <button key={item} disabled={soldOut} className={size === item ? 'active' : ''} onClick={() => { setSize(item); setSizeError(false) }} title={soldOut ? 'Esgotado' : undefined}>{item}</button>
          })}</div>
          {sizeError && <p className="field-error">Escolha um tamanho para continuar.</p>}
          {product.soldOut?.length ? <p className="muted small">Tamanho esgotado? Fale com a gente no atendimento para avisarmos quando voltar.</p> : null}
        </div>

        <div className="buy-actions">
          <QtyControl value={qty} onChange={setQty} />
          <button className="primary-button grow" onClick={add}><Icon name="bag" size={18} /> Adicionar à sacola</button>
          <button className={`icon-button bordered ${isFavorite ? 'selected' : ''}`} onClick={() => toggleFavorite(product.id)} aria-label={isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}><Icon name={isFavorite ? 'heartFilled' : 'heart'} /></button>
        </div>

        <ul className="perks">
          <li><Icon name="truck" size={18} /> Frete grátis acima de {formatPrice(FREE_SHIPPING)}</li>
          <li><Icon name="swap" size={18} /> Primeira troca grátis em até 30 dias</li>
          <li><Icon name="lock" size={18} /> Compra segura</li>
        </ul>

        <ShippingCalculator price={product.price * qty} />

        <Accordion title="Descrição" open><p>{product.description}</p></Accordion>
        <Accordion title="Detalhes e cuidados"><ul>{product.details.map((detail) => <li key={detail}>{detail}</li>)}</ul></Accordion>
        <Accordion title="Trocas e devoluções"><p>Você tem até 30 dias após o recebimento para trocar ou devolver. A primeira troca é por nossa conta. <a href="#/trocas">Saiba mais</a></p></Accordion>
      </div>
    </div>

    {related.length > 0 && <section className="section">
      <div className="section-heading"><p className="eyebrow">Complete o look</p><h2>Você também vai amar</h2></div>
      <ProductRail items={[...related, ...others].slice(0, 8)} />
    </section>}

    {zoom !== null && <div className="lightbox" onClick={() => setZoom(null)} role="dialog" aria-label={`Foto ampliada de ${product.name}`}>
      <img key={zoom} src={images[zoom].replace('w=1000', 'w=1600')} alt={product.name} onClick={(event) => event.stopPropagation()} />
      <button className="lightbox-close" onClick={() => setZoom(null)} aria-label="Fechar"><Icon name="close" /></button>
      <button className="lightbox-nav prev" onClick={(event) => { event.stopPropagation(); setZoom((zoom + images.length - 1) % images.length) }} aria-label="Foto anterior"><Icon name="arrowLeft" /></button>
      <button className="lightbox-nav next" onClick={(event) => { event.stopPropagation(); setZoom((zoom + 1) % images.length) }} aria-label="Próxima foto"><Icon name="arrow" /></button>
      <span className="lightbox-count">0{zoom + 1} / 0{images.length}</span>
    </div>}

    {guideOpen && <div className="overlay center" onClick={() => setGuideOpen(false)}>
      <div className="modal" onClick={(event) => event.stopPropagation()} role="dialog" aria-label="Guia de medidas">
        <div className="drawer-head"><h2>Guia de medidas</h2><button className="icon-button" onClick={() => setGuideOpen(false)} aria-label="Fechar"><Icon name="close" /></button></div>
        <SizeTable />
        <p className="muted small">As medidas são do corpo, não da peça. Em dúvida entre dois tamanhos, escolha o maior para peças justas.</p>
      </div>
    </div>}
  </div>
}
