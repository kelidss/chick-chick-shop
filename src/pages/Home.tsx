import { useEffect, useState, type CSSProperties } from 'react'
import { categories, categoryCovers, img, products } from '../data'
import { Icon, Newsletter, ProductGrid, ProductRail } from '../components'
import { formatPrice } from '../store'
import { CountUp, Marquee, Reveal, SplitText } from '../motion'


const heroSlides = [
  { photos: ['1791300997512-d222760c2721', '1762395500105-988d1860c152', '1791215303031-d8803dde4af7'], eyebrow: 'Coleção Verão 2027', title: 'Brilho natural', text: 'Tecidos leves, cortes que abraçam e tons da natureza.' },
  { photos: ['1551803091-e20673f15770', '1764265148862-7ee72a4fb367', '1784139022507-78e234c05ba0'], eyebrow: 'Festa & ocasiões', title: 'Noites de lua', text: 'Vestidos para os momentos que você vai querer lembrar.' },
]

const services = [
  { icon: 'truck', title: 'Frete grátis', text: 'Em compras acima de R$ 499 para todo o Brasil.' },
  { icon: 'card', title: '6x sem juros', text: 'Ou 5% de desconto pagando no Pix.' },
  { icon: 'swap', title: 'Troca fácil', text: 'A primeira troca é por nossa conta, em até 30 dias.' },
  { icon: 'gift', title: 'Embalagem presente', text: 'Cada pedido chega embrulhado com carinho.' },
] as const

const lookbook = ['1625158244856-e5e20f733c1f', '1773921636042-a4ed88f78feb', '1790802222952-eb7e610de0d1', '1789145508216-ade0a26d518a', '1772537768973-1174c03b6ef6', '1704775990154-b87562565d4c']

function Hero() {
  const [slide, setSlide] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setSlide((current) => (current + 1) % heroSlides.length), 7000)
    return () => clearInterval(timer)
  }, [slide])

  return <section className="hero">
    {heroSlides.map((item, s) => <div key={item.title} className={`hero-slide ${slide === s ? 'active' : ''}`} aria-hidden={slide !== s}>
      <div className="hero-panels">
        {item.photos.map((photo, i) => <div className="hero-panel" key={photo} style={{ transitionDelay: `${i * 0.12}s` }}>
          <img src={img(photo, 1000)} alt="" style={{ animationDelay: `${i * 0.12}s` }} />
        </div>)}
      </div>
      <div className="hero-content">
        <p className="eyebrow">{item.eyebrow}</p>
        <h1>{[...item.title].map((char, i) => <span key={i} className="hero-char" style={{ transitionDelay: `${0.35 + i * 0.04}s` }}>{char === ' ' ? ' ' : char}</span>)}</h1>
        <p className="hero-text">{item.text}</p>
        <div className="hero-actions">
          <a className="primary-button light" href="#/loja?ordem=novidades">Descobrir a coleção</a>
          <a className="text-link light" href="#/loja?categoria=Vestidos">Ver vestidos <Icon name="arrow" size={16} /></a>
        </div>
      </div>
    </div>)}
    <div className="hero-progress">
      {heroSlides.map((item, s) => <button key={item.title} className={slide === s ? 'active' : ''} onClick={() => setSlide(s)} aria-label={`Ver ${item.title}`}>
        <span>0{s + 1}</span><i><b /></i>
      </button>)}
    </div>
    <button className="scroll-hint" onClick={() => document.getElementById('inicio')?.scrollIntoView({ behavior: 'smooth' })} aria-label="Rolar para baixo"><span>Role</span><i /></button>
  </section>
}

function SectionHead({ index, eyebrow, title, link, linkLabel = 'Ver tudo' }: { index: string; eyebrow: string; title: string; link?: string; linkLabel?: string }) {
  return <div className="section-head">
    <div>
      <p className="eyebrow" data-reveal><span>{index}</span> {eyebrow}</p>
      <SplitText as="h2" text={title} />
    </div>
    {link && <a className="text-link" href={link} data-reveal>{linkLabel} <Icon name="arrow" size={16} /></a>}
  </div>
}

const shortName = (category: string) => category === 'Calças e Macaquinhos' ? 'Calças' : category

/** Painéis de imagem que se expandem ao passar o mouse (no celular viram cartões deslizantes). */
function CategoryPanels() {
  const [active, setActive] = useState(0)
  return <section className="category-section">
    <SectionHead index="02" eyebrow="Explore" title="Categorias" link="#/loja" linkLabel="Toda a loja" />
    <div className="category-panels" data-reveal>
      {categories.map((category, i) => {
        const count = products.filter((product) => product.category === category).length
        return <a key={category} href={`#/loja?categoria=${encodeURIComponent(category)}`}
          className={`category-panel ${active === i ? 'active' : ''}`}
          onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)}
          style={{ '--i': i } as CSSProperties}>
          <img src={img(categoryCovers[category], 900)} alt="" loading="lazy" />
          <span className="panel-index">0{i + 1}</span>
          <span className="panel-vertical">{shortName(category)}</span>
          <div className="panel-content">
            <p>{count} {count === 1 ? 'peça' : 'peças'}</p>
            <h3>{shortName(category)}</h3>
            <span className="panel-cta">Explorar <Icon name="arrow" size={16} /></span>
          </div>
        </a>
      })}
    </div>
  </section>
}

export function Home() {
  const newest = [...products].sort((a, b) => b.createdAt - a.createdAt).slice(0, 8)
  const bestSellers = [...products].sort((a, b) => b.sales - a.sales).slice(0, 10)
  const lookProducts = ['vestido-estela', 'vestido-siena', 'bolsa-lua'].map((slug) => products.find((product) => product.slug === slug)!)

  return <>
    <Hero />

    <Marquee items={['Nova coleção Verão 2027', 'Frete grátis acima de R$ 499', 'Feito no Brasil', '6x sem juros', '5% off no Pix', 'Primeira troca grátis']} />

    <section className="statement" id="inicio">
      <Reveal type="image" className="statement-img left"><img data-parallax="-0.1" src={img('1791215303031-d8803dde4af7', 600)} alt="" /></Reveal>
      <div className="statement-copy">
        <p className="eyebrow" data-reveal>Selena · desde 2027</p>
        <SplitText as="p" className="statement-text" text="Como a lua, você muda, cresce e se reinventa. Criamos peças para acompanhar cada uma das suas fases — com leveza, presença e elegância." />
        <Reveal delay={0.3}><a className="text-link" href="#/sobre">Nossa história <Icon name="arrow" size={16} /></a></Reveal>
      </div>
      <Reveal type="image" delay={0.2} className="statement-img right"><img data-parallax="0.12" src={img('1704775990154-b87562565d4c', 600)} alt="" /></Reveal>
    </section>

    <section className="section">
      <SectionHead index="01" eyebrow="Acabou de chegar" title="Lançamentos" link="#/loja?ordem=novidades" />
      <ProductGrid items={newest} />
    </section>

    <CategoryPanels />

    <section className="editorial">
      <div className="editorial-media">
        <Reveal type="image" className="editorial-main"><img data-parallax="0.08" src={img('1551803091-e20673f15770', 1100)} alt="Modelo com vestido longo de renda" /></Reveal>
        <Reveal type="image" delay={0.2} className="editorial-inset"><img src={img('1784139022507-78e234c05ba0', 600)} alt="" /></Reveal>
      </div>
      <div className="editorial-copy">
        <p className="eyebrow" data-reveal><span>03</span> Editorial</p>
        <SplitText as="h2" text="Vestidos para todas as fases" />
        <Reveal delay={0.2}><p>Do primeiro café ao último brinde: modelagens fluidas, rendas delicadas e cores que acendem a noite. Cada vestido é pensado para durar muitas estações.</p></Reveal>
        <Reveal delay={0.25} className="look-list">
          <p className="eyebrow">Neste look</p>
          {lookProducts.map((product) => <a key={product.id} href={`#/produto/${product.slug}`} className="look-item">
            <img src={img(product.photo, 160)} alt="" />
            <span><strong>{product.name}</strong>{formatPrice(product.price)}</span>
            <Icon name="arrow" size={16} />
          </a>)}
        </Reveal>
        <Reveal delay={0.35}><a className="primary-button" href="#/loja?categoria=Vestidos">Comprar vestidos</a></Reveal>
      </div>
    </section>

    <section className="section">
      <SectionHead index="04" eyebrow="As queridinhas" title="Mais vendidos" link="#/loja?ordem=vendidos" />
      <ProductRail items={bestSellers} />
    </section>

    <section className="manifesto">
      <div className="manifesto-bg"><img data-parallax="0.18" src={img('1764265555430-5abe125e9609', 1600)} alt="" /></div>
      <div className="manifesto-inner">
        <p className="eyebrow" data-reveal>O jeito Selena</p>
        <SplitText as="h2" text="Menos pressa. Mais presença." />
        <div className="stats">
          <Reveal delay={0.1}><strong><CountUp to={12000} suffix="+" /></strong><span>clientes apaixonadas</span></Reveal>
          <Reveal delay={0.2}><strong><CountUp to={100} suffix="%" /></strong><span>produção nacional</span></Reveal>
          <Reveal delay={0.3}><strong><CountUp to={30} /></strong><span>dias para trocar</span></Reveal>
        </div>
        <Reveal delay={0.4}><a className="text-link light" href="#/sobre">Conheça a nossa história <Icon name="arrow" size={16} /></a></Reveal>
      </div>
    </section>

    <section className="section lookbook">
      <div className="insta-mosaic">
        {lookbook.map((photo, i) => <Reveal key={photo} type="image" delay={i * 0.08} className={`insta-tile t${i}`}>
          <a href="#/loja?ordem=novidades" aria-label="Ver a coleção"><img src={img(photo, 700)} alt="" loading="lazy" /><span><Icon name="arrow" /></span></a>
        </Reveal>)}
        <div className="insta-card">
          <p className="eyebrow" data-reveal><span>05</span> Inspirações</p>
          <SplitText as="h2" text="Lookbook Verão" />
          <Reveal delay={0.2}><p className="muted">Combinações pensadas pela nossa curadoria para cada momento do seu dia.</p></Reveal>
          <Reveal delay={0.3}><a className="ghost-button" href="#/loja?ordem=novidades">Ver a coleção</a></Reveal>
        </div>
      </div>
    </section>

    <section className="services">
      {services.map((service, i) => <Reveal key={service.title} delay={i * 0.1} className="service">
        <span className="service-icon"><Icon name={service.icon} /></span>
        <h3>{service.title}</h3>
        <p>{service.text}</p>
      </Reveal>)}
    </section>

    <Newsletter />
  </>
}
