import { useState, type FormEvent, type ReactNode } from 'react'
import { img } from '../data'
import { FreeShippingBar, Icon, Logo } from '../components'
import { COUPONS, formatPrice, FREE_SHIPPING, navigate, useStore, type CartItem } from '../store'

type Payment = 'pix' | 'cartao' | 'boleto'
type Shipping = 'economico' | 'expresso'

export type Order = {
  number: string
  date: string
  name: string
  email: string
  address: string
  items: { name: string; size: string; color: string; qty: number; price: number; photo: string }[]
  subtotal: number
  discount: number
  shipping: number
  total: number
  payment: Payment
  installments: number
  shippingMethod: string
}

const ORDERS_KEY = 'selena:orders'
export const loadOrder = (number: string): Order | undefined => {
  try { return (JSON.parse(localStorage.getItem(ORDERS_KEY) ?? '[]') as Order[]).find((order) => order.number === number) } catch { return undefined }
}
const saveOrder = (order: Order) => {
  const orders = JSON.parse(localStorage.getItem(ORDERS_KEY) ?? '[]') as Order[]
  localStorage.setItem(ORDERS_KEY, JSON.stringify([order, ...orders].slice(0, 20)))
}

const masks = {
  cep: (value: string) => value.replace(/\D/g, '').slice(0, 8).replace(/(\d{5})(\d)/, '$1-$2'),
  phone: (value: string) => value.replace(/\D/g, '').slice(0, 11).replace(/(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d{1,4})$/, '$1-$2'),
  cpf: (value: string) => value.replace(/\D/g, '').slice(0, 11).replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'),
}

const shippingCost = (method: Shipping, cep: string, subtotal: number) => {
  const region = Number(cep[0] ?? 0)
  const base = region <= 3 ? 19.9 : region <= 6 ? 27.9 : 34.9
  if (method === 'economico') return subtotal >= FREE_SHIPPING ? 0 : base
  return base + 15
}

function Field({ label, children, wide = false, error }: { label: string; children: ReactNode; wide?: boolean; error?: string }) {
  return <label className={`field ${wide ? 'wide' : ''} ${error ? 'has-error' : ''}`}><span>{label}</span>{children}{error && <small className="field-error">{error}</small>}</label>
}

function OrderSummary({ cart, subtotal, discountValue, shipping, total, children }: { cart: CartItem[]; subtotal: number; discountValue: number; shipping: number | null; total: number; children?: ReactNode }) {
  return <aside className="order-summary">
    <h2>Resumo do pedido</h2>
    <div className="summary-items">{cart.map((item) => <div className="summary-item" key={item.key}>
      <span className="summary-thumb"><img src={img(item.product.photo, 160)} alt="" /><i>{item.qty}</i></span>
      <div><strong>{item.product.name}</strong><p>{item.color} · Tam. {item.size}</p></div>
      <span>{formatPrice(item.product.price * item.qty)}</span>
    </div>)}</div>
    {children}
    <div className="summary-row"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
    {discountValue > 0 && <div className="summary-row discount"><span>Descontos</span><span>− {formatPrice(discountValue)}</span></div>}
    <div className="summary-row"><span>Frete</span><span>{shipping === null ? 'Informe o CEP' : shipping === 0 ? 'Grátis' : formatPrice(shipping)}</span></div>
    <div className="summary-row total"><span>Total</span><strong>{formatPrice(total)}</strong></div>
  </aside>
}

export function Checkout() {
  const { cart, subtotal, coupon, setCoupon, clearCart, showToast } = useStore()
  const [form, setForm] = useState({ email: '', name: '', phone: '', cpf: '', cep: '', street: '', number: '', complement: '', district: '', city: '', state: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [cepStatus, setCepStatus] = useState<'idle' | 'loading' | 'ok' | 'error'>('idle')
  const [shippingMethod, setShippingMethod] = useState<Shipping>('economico')
  const [payment, setPayment] = useState<Payment>('pix')
  const [installments, setInstallments] = useState(1)
  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState('')

  if (!cart.length) return <div className="page empty-block">
    <span><Icon name="bag" size={30} /></span>
    <h3>Sua sacola está vazia</h3>
    <p>Adicione algumas peças para finalizar a compra.</p>
    <a className="primary-button" href="#/loja">Ir para a loja</a>
  </div>

  const update = (key: keyof typeof form, value: string) => { setForm((current) => ({ ...current, [key]: value })); setErrors((current) => ({ ...current, [key]: '' })) }
  const cepDigits = form.cep.replace(/\D/g, '')
  const couponRate = coupon ? COUPONS[coupon] ?? 0 : 0
  const couponValue = subtotal * couponRate
  const pixValue = payment === 'pix' ? (subtotal - couponValue) * 0.05 : 0
  const shipping = cepDigits.length === 8 ? shippingCost(shippingMethod, cepDigits, subtotal) : null
  const total = subtotal - couponValue - pixValue + (shipping ?? 0)

  const lookupCep = async (value: string) => {
    const digits = value.replace(/\D/g, '')
    if (digits.length !== 8) return
    setCepStatus('loading')
    try {
      const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`)
      const data = await response.json()
      if (data.erro) throw new Error('CEP não encontrado')
      setForm((current) => ({ ...current, street: data.logradouro || current.street, district: data.bairro || current.district, city: data.localidade || current.city, state: data.uf || current.state }))
      setCepStatus('ok')
    } catch {
      setCepStatus('error')
    }
  }

  const applyCoupon = (event: FormEvent) => {
    event.preventDefault()
    const code = couponInput.trim().toUpperCase()
    if (COUPONS[code]) { setCoupon(code); setCouponInput(''); setCouponError(''); showToast(`Cupom ${code} aplicado ✦`) }
    else setCouponError('Cupom inválido ou expirado.')
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const required: (keyof typeof form)[] = ['email', 'name', 'phone', 'cep', 'street', 'number', 'district', 'city', 'state']
    const nextErrors: Record<string, string> = {}
    required.forEach((key) => { if (!form[key].trim()) nextErrors[key] = 'Campo obrigatório' })
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) nextErrors.email = 'E-mail inválido'
    if (form.phone && form.phone.replace(/\D/g, '').length < 10) nextErrors.phone = 'Telefone incompleto'
    if (form.cep && cepDigits.length !== 8) nextErrors.cep = 'CEP incompleto'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      document.querySelector('.has-error, [aria-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    const order: Order = {
      number: String(Date.now()).slice(-6),
      date: new Date().toISOString(),
      name: form.name,
      email: form.email,
      address: `${form.street}, ${form.number}${form.complement ? ` – ${form.complement}` : ''} · ${form.district}, ${form.city}/${form.state} · ${form.cep}`,
      items: cart.map((item) => ({ name: item.product.name, size: item.size, color: item.color, qty: item.qty, price: item.product.price, photo: item.product.photo })),
      subtotal,
      discount: couponValue + pixValue,
      shipping: shipping ?? 0,
      total,
      payment,
      installments: payment === 'cartao' ? installments : 1,
      shippingMethod: shippingMethod === 'economico' ? 'Econômico' : 'Expresso',
    }
    saveOrder(order)
    clearCart()
    navigate(`/pedido/${order.number}`)
  }

  const err = (key: string) => errors[key] || undefined

  return <div className="checkout-page">
    <header className="checkout-header">
      <a className="link-button" href="#/loja"><Icon name="arrowLeft" size={17} /> Continuar comprando</a>
      <Logo />
      <span className="secure"><Icon name="lock" size={16} /> Compra segura</span>
    </header>

    <div className="checkout-layout">
      <form className="checkout-form" onSubmit={submit} noValidate>
        <section className="checkout-step">
          <h2><span>1</span> Identificação</h2>
          <div className="fields">
            <Field label="E-mail" wide error={err('email')}><input type="email" autoComplete="email" value={form.email} onChange={(event) => update('email', event.target.value)} /></Field>
            <Field label="Nome completo" wide error={err('name')}><input autoComplete="name" value={form.name} onChange={(event) => update('name', event.target.value)} /></Field>
            <Field label="Celular / WhatsApp" error={err('phone')}><input type="tel" autoComplete="tel" inputMode="numeric" value={form.phone} onChange={(event) => update('phone', masks.phone(event.target.value))} placeholder="(00) 00000-0000" /></Field>
            <Field label="CPF (para a nota fiscal)"><input inputMode="numeric" value={form.cpf} onChange={(event) => update('cpf', masks.cpf(event.target.value))} placeholder="000.000.000-00" /></Field>
          </div>
        </section>

        <section className="checkout-step">
          <h2><span>2</span> Entrega</h2>
          <div className="fields">
            <Field label="CEP" error={err('cep')}>
              <input inputMode="numeric" autoComplete="postal-code" value={form.cep} onChange={(event) => { const value = masks.cep(event.target.value); update('cep', value); lookupCep(value) }} placeholder="00000-000" />
            </Field>
            <p className="cep-status">{cepStatus === 'loading' ? 'Buscando endereço…' : cepStatus === 'error' ? 'Não encontramos o CEP, preencha manualmente.' : cepStatus === 'ok' ? <><Icon name="check" size={15} /> Endereço encontrado</> : ''}</p>
            <Field label="Endereço" wide error={err('street')}><input autoComplete="address-line1" value={form.street} onChange={(event) => update('street', event.target.value)} /></Field>
            <Field label="Número" error={err('number')}><input value={form.number} onChange={(event) => update('number', event.target.value)} /></Field>
            <Field label="Complemento"><input value={form.complement} onChange={(event) => update('complement', event.target.value)} placeholder="Apto, bloco…" /></Field>
            <Field label="Bairro" error={err('district')}><input value={form.district} onChange={(event) => update('district', event.target.value)} /></Field>
            <Field label="Cidade" error={err('city')}><input autoComplete="address-level2" value={form.city} onChange={(event) => update('city', event.target.value)} /></Field>
            <Field label="UF" error={err('state')}><input maxLength={2} autoComplete="address-level1" value={form.state} onChange={(event) => update('state', event.target.value.toUpperCase())} /></Field>
          </div>
          <div className="choice-list">
            {(['economico', 'expresso'] as Shipping[]).map((method) => {
              const cost = cepDigits.length === 8 ? shippingCost(method, cepDigits, subtotal) : null
              return <label key={method} className={`choice ${shippingMethod === method ? 'active' : ''}`}>
                <input type="radio" name="shipping" checked={shippingMethod === method} onChange={() => setShippingMethod(method)} />
                <span className="choice-dot" />
                <span className="choice-text"><strong>{method === 'economico' ? 'Econômico' : 'Expresso'}</strong>{method === 'economico' ? '5 a 9 dias úteis' : '1 a 3 dias úteis'}</span>
                <strong>{cost === null ? '—' : cost === 0 ? 'Grátis' : formatPrice(cost)}</strong>
              </label>
            })}
          </div>
        </section>

        <section className="checkout-step">
          <h2><span>3</span> Pagamento</h2>
          <div className="choice-list">
            <label className={`choice ${payment === 'pix' ? 'active' : ''}`}>
              <input type="radio" name="payment" checked={payment === 'pix'} onChange={() => setPayment('pix')} />
              <span className="choice-dot" />
              <span className="choice-text"><strong>Pix</strong>Aprovação imediata · 5% de desconto</span>
              <span className="product-tag">-5%</span>
            </label>
            <label className={`choice ${payment === 'cartao' ? 'active' : ''}`}>
              <input type="radio" name="payment" checked={payment === 'cartao'} onChange={() => setPayment('cartao')} />
              <span className="choice-dot" />
              <span className="choice-text"><strong>Cartão de crédito</strong>Em até 6x sem juros</span>
              <Icon name="card" />
            </label>
            {payment === 'cartao' && <div className="choice-detail">
              <Field label="Parcelamento" wide>
                <select value={installments} onChange={(event) => setInstallments(Number(event.target.value))}>
                  {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}x de {formatPrice(total / n)} sem juros</option>)}
                </select>
              </Field>
              <p className="muted small"><Icon name="lock" size={14} /> Os dados do cartão são digitados no ambiente seguro do meio de pagamento, na próxima etapa.</p>
            </div>}
            <label className={`choice ${payment === 'boleto' ? 'active' : ''}`}>
              <input type="radio" name="payment" checked={payment === 'boleto'} onChange={() => setPayment('boleto')} />
              <span className="choice-dot" />
              <span className="choice-text"><strong>Boleto bancário</strong>Vencimento em 2 dias úteis</span>
            </label>
          </div>
        </section>

        <button className="primary-button full big" type="submit"><Icon name="lock" size={18} /> Finalizar pedido · {formatPrice(total)}</button>
        <p className="muted small center">Ao finalizar, você concorda com nossa política de trocas e privacidade.</p>
      </form>

      <OrderSummary cart={cart} subtotal={subtotal} discountValue={couponValue + pixValue} shipping={shipping} total={total}>
        <FreeShippingBar subtotal={subtotal} />
        {coupon ? <div className="coupon-applied"><span><Icon name="gift" size={17} /> Cupom <strong>{coupon}</strong> (−{Math.round(couponRate * 100)}%)</span><button className="link-button" onClick={() => setCoupon(null)}>Remover</button></div>
          : <form className="coupon" onSubmit={applyCoupon}>
            <input value={couponInput} onChange={(event) => { setCouponInput(event.target.value); setCouponError('') }} placeholder="Cupom de desconto" aria-label="Cupom de desconto" />
            <button className="ghost-button small" type="submit">Aplicar</button>
            {couponError && <small className="field-error">{couponError}</small>}
          </form>}
        {pixValue > 0 && <p className="pix-note">Desconto Pix de {formatPrice(pixValue)} incluído</p>}
      </OrderSummary>
    </div>
  </div>
}

export function OrderSuccess({ number }: { number: string }) {
  const order = loadOrder(number)
  if (!order) return <div className="page empty-block"><h3>Pedido não encontrado</h3><a className="primary-button" href="#/">Voltar ao início</a></div>
  const paymentLabel = { pix: 'Pix', cartao: `Cartão de crédito em ${order.installments}x`, boleto: 'Boleto bancário' }[order.payment]

  return <div className="page success-page">
    <div className="success-hero">
      <span className="success-icon"><Icon name="check" size={34} /></span>
      <p className="eyebrow">Pedido nº {order.number}</p>
      <h1>Obrigada, <em>{order.name.split(' ')[0]}!</em></h1>
      <p className="muted">Recebemos o seu pedido e enviamos os detalhes para <strong>{order.email}</strong>.
        {order.payment === 'pix' && ' Assim que o pagamento via Pix for confirmado, começamos a preparar tudo com carinho.'}
        {order.payment === 'boleto' && ' O boleto vence em 2 dias úteis.'}
        {order.payment === 'cartao' && ' Você receberá a confirmação do pagamento por e-mail.'}</p>
    </div>
    <div className="success-grid">
      <div className="success-card">
        <h3>Itens</h3>
        {order.items.map((item) => <div className="summary-item" key={`${item.name}${item.size}${item.color}`}>
          <span className="summary-thumb"><img src={img(item.photo, 160)} alt="" /><i>{item.qty}</i></span>
          <div><strong>{item.name}</strong><p>{item.color} · Tam. {item.size}</p></div>
          <span>{formatPrice(item.price * item.qty)}</span>
        </div>)}
        <div className="summary-row"><span>Subtotal</span><span>{formatPrice(order.subtotal)}</span></div>
        {order.discount > 0 && <div className="summary-row discount"><span>Descontos</span><span>− {formatPrice(order.discount)}</span></div>}
        <div className="summary-row"><span>Frete ({order.shippingMethod})</span><span>{order.shipping === 0 ? 'Grátis' : formatPrice(order.shipping)}</span></div>
        <div className="summary-row total"><span>Total</span><strong>{formatPrice(order.total)}</strong></div>
      </div>
      <div className="success-card">
        <h3>Entrega</h3>
        <p>{order.address}</p>
        <h3>Pagamento</h3>
        <p>{paymentLabel}</p>
        <ol className="timeline">
          <li className="done">Pedido recebido</li>
          <li>Pagamento confirmado</li>
          <li>Em separação</li>
          <li>Enviado</li>
        </ol>
      </div>
    </div>
    <div className="center"><a className="primary-button" href="#/">Continuar comprando <Icon name="arrow" size={18} /></a></div>
  </div>
}
