import { lifestyle, products } from '../data'
import { Breadcrumbs, Icon, ProductGrid } from '../components'
import { useStore } from '../store'
import { SizeTable } from './ProductPage'

export function Favorites() {
  const { favorites } = useStore()
  const items = products.filter((product) => favorites.includes(product.id))
  return <div className="page">
    <Breadcrumbs items={[{ label: 'Favoritos' }]} />
    <header className="page-title"><h1>Meus favoritos</h1><p className="muted">{items.length} {items.length === 1 ? 'peça salva' : 'peças salvas'}</p></header>
    {items.length ? <ProductGrid items={items} /> : <div className="empty-block">
      <span><Icon name="heart" size={30} /></span>
      <h3>Nenhum favorito ainda</h3>
      <p>Toque no coração das peças que você amar para guardá-las aqui.</p>
      <a className="primary-button" href="#/loja">Explorar a loja</a>
    </div>}
  </div>
}

const faq = [
  ['Qual o prazo de entrega?', 'O prazo depende do seu CEP e da modalidade escolhida. No envio expresso, capitais do Sudeste recebem em 1 a 3 dias úteis.'],
  ['Como funciona o frete grátis?', 'Compras a partir de R$ 499 têm frete econômico grátis para todo o Brasil.'],
  ['Quais formas de pagamento vocês aceitam?', 'Pix (com 5% de desconto), cartão de crédito em até 6x sem juros e boleto bancário.'],
  ['Como faço uma troca?', 'Fale com a gente pelo atendimento em até 30 dias após o recebimento. A primeira troca é grátis.'],
  ['Como escolho meu tamanho?', 'Cada produto tem um guia de medidas. Em caso de dúvida, nosso time ajuda você pelo WhatsApp.'],
]

export function InfoPage({ page }: { page: string }) {
  if (page === 'sobre') return <div className="page info-page">
    <Breadcrumbs items={[{ label: 'Nossa história' }]} />
    <div className="about-hero">
      <div>
        <p className="eyebrow">Nossa história</p>
        <h1>Moda para todas<br /><em>as suas fases</em></h1>
        <p>A Selena nasceu da vontade de criar roupas que acompanham a mulher em cada momento da vida — assim como a lua, que muda de forma sem deixar de ser ela mesma.</p>
        <p>Escolhemos tecidos naturais, modelagens que respeitam o corpo real e produção em pequenas quantidades, com fornecedores que conhecemos de perto.</p>
        <a className="primary-button" href="#/loja">Conhecer a coleção <Icon name="arrow" size={18} /></a>
      </div>
      <div className="arch"><img src={lifestyle.store} alt="Modelo com vestido longo Selena" /></div>
    </div>
    <div className="values">
      <div><Icon name="moon" size={26} /><h3>Atemporal</h3><p>Peças que atravessam estações e tendências.</p></div>
      <div><Icon name="heart" size={26} /><h3>Feito com cuidado</h3><p>Produção local em pequenos lotes.</p></div>
      <div><Icon name="gift" size={26} /><h3>Experiência</h3><p>Cada pedido chega como um presente.</p></div>
    </div>
  </div>

  if (page === 'trocas') return <div className="page info-page narrow">
    <Breadcrumbs items={[{ label: 'Trocas e devoluções' }]} />
    <header className="page-title"><h1>Trocas e devoluções</h1></header>
    <ol className="steps-list">
      <li><strong>Solicite em até 30 dias</strong>Fale com nosso atendimento informando o número do pedido.</li>
      <li><strong>Embale a peça</strong>Com etiqueta, sem sinais de uso e na embalagem original.</li>
      <li><strong>Envie pelos Correios</strong>Mandamos um código de postagem. A primeira troca é por nossa conta.</li>
      <li><strong>Receba a nova peça ou o reembolso</strong>Em até 7 dias úteis após recebermos a devolução.</li>
    </ol>
  </div>

  if (page === 'medidas') return <div className="page info-page narrow">
    <Breadcrumbs items={[{ label: 'Guia de medidas' }]} />
    <header className="page-title"><h1>Guia de medidas</h1><p className="muted">Medidas do corpo, em centímetros.</p></header>
    <SizeTable />
  </div>

  return <div className="page info-page narrow">
    <Breadcrumbs items={[{ label: 'Atendimento' }]} />
    <header className="page-title"><h1>Atendimento</h1><p className="muted">Segunda a sexta, das 9h às 18h.</p></header>
    <div className="contact-cards">
      <div><Icon name="whatsapp" size={26} /><h3>WhatsApp</h3><p>Resposta em poucos minutos</p></div>
      <div><Icon name="truck" size={26} /><h3>Pedidos</h3><p>Acompanhe sua entrega com o número do pedido</p></div>
      <div><Icon name="chat" size={26} /><h3>E-mail</h3><p>Resposta em até 24h</p></div>
    </div>
    <h2 className="faq-title">Perguntas frequentes</h2>
    {faq.map(([question, answer]) => <details className="accordion" key={question}><summary>{question}<Icon name="plus" size={18} /></summary><div><p>{answer}</p></div></details>)}
  </div>
}
