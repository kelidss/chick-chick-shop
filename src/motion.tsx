import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Observa qualquer elemento com [data-reveal] (inclusive os que aparecem depois)
 * e adiciona a classe `is-in` quando ele entra na tela.
 */
export function useRevealObserver() {
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('is-in')
        io.unobserve(entry.target)
      })
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 })

    const scan = (root: ParentNode) => root.querySelectorAll('[data-reveal]:not(.is-in)').forEach((el) => {
      if (reduced()) el.classList.add('is-in'); else io.observe(el)
    })
    scan(document)
    const mo = new MutationObserver((mutations) => mutations.forEach((m) => m.addedNodes.forEach((node) => {
      if (!(node instanceof HTMLElement)) return
      if (node.matches('[data-reveal]')) io.observe(node)
      scan(node)
    })))
    mo.observe(document.body, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [])
}

/** Move suavemente os elementos com [data-parallax="0.15"] conforme a rolagem. */
export function useParallax() {
  useEffect(() => {
    if (reduced()) return
    let frame = 0
    const update = () => {
      frame = 0
      const vh = window.innerHeight
      document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
        const rect = el.parentElement!.getBoundingClientRect()
        if (rect.bottom < -100 || rect.top > vh + 100) return
        const speed = Number(el.dataset.parallax) || 0.12
        const offset = (rect.top + rect.height / 2 - vh / 2) * speed
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0) scale(1.12)`
      })
    }
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    const mo = new MutationObserver(onScroll)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); mo.disconnect(); cancelAnimationFrame(frame) }
  }, [])
}

/** Texto que surge linha a linha / palavra a palavra. */
export function SplitText({ text, as: Tag = 'span', className = '', delay = 0, by = 'word' }: { text: string; as?: 'span' | 'h1' | 'h2' | 'p'; className?: string; delay?: number; by?: 'word' | 'char' }) {
  const parts = by === 'char' ? [...text] : text.split(' ')
  return <Tag className={`split ${className}`} data-reveal aria-label={text}>
    {parts.map((part, i) => <Fragment key={i}>
      <span className="split-mask" aria-hidden="true">
        <span className="split-item" style={{ transitionDelay: `${delay + i * (by === 'char' ? 0.035 : 0.07)}s` }}>{part === ' ' ? ' ' : part}</span>
      </span>
      {by === 'word' && i < parts.length - 1 ? ' ' : null}
    </Fragment>)}
  </Tag>
}

/** Envolve qualquer bloco com animação de entrada. */
export function Reveal({ children, delay = 0, className = '', type = 'up', style }: { children: ReactNode; delay?: number; className?: string; type?: 'up' | 'fade' | 'image' | 'line'; style?: CSSProperties }) {
  return <div className={`reveal reveal-${type} ${className}`} data-reveal style={{ ...style, transitionDelay: `${delay}s` }}>{children}</div>
}

/** Faixa de texto em movimento contínuo. */
export function Marquee({ items, speed = 40 }: { items: string[]; speed?: number }) {
  const row = items.map((item, i) => <span key={i}>{item}<i>✦</i></span>)
  return <div className="marquee" aria-hidden="true">
    <div className="marquee-track" style={{ animationDuration: `${speed}s` }}>{row}{row}{row}</div>
  </div>
}

/** Tela de abertura: o nome Selena se revela e a cortina sobe. Só aparece uma vez por visita. */
export function Intro() {
  const [stage, setStage] = useState<'show' | 'leave' | 'done'>(() => sessionStorage.getItem('selena:intro') || reduced() ? 'done' : 'show')
  useEffect(() => {
    if (stage === 'done') return
    sessionStorage.setItem('selena:intro', '1')
    document.body.style.overflow = 'hidden'
    const t1 = setTimeout(() => setStage('leave'), 1700)
    const t2 = setTimeout(() => { setStage('done'); document.body.style.overflow = '' }, 2600)
    return () => { clearTimeout(t1); clearTimeout(t2); document.body.style.overflow = '' }
  }, [stage])
  if (stage === 'done') return null
  return <div className={`intro ${stage === 'leave' ? 'leave' : ''}`} aria-hidden="true">
    <div className="intro-inner">
      <svg className="intro-moon" viewBox="0 0 24 24"><path d="M15.5 3.5a8.5 8.5 0 1 0 5 15.4A9.5 9.5 0 0 1 15.5 3.5Z" /></svg>
      <div className="intro-word">{[...'SELENA'].map((letter, i) => <span key={i} style={{ animationDelay: `${0.25 + i * 0.08}s` }}>{letter}</span>)}</div>
      <p>moda para todas as fases</p>
    </div>
  </div>
}

/** Número que conta até o valor quando aparece. */
export function CountUp({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [value, setValue] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      io.disconnect()
      const start = performance.now()
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / 1600)
        setValue(Math.round(to * (1 - Math.pow(1 - p, 3))))
        if (p < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    io.observe(el)
    return () => io.disconnect()
  }, [to])
  return <span ref={ref}>{value.toLocaleString('pt-BR')}{suffix}</span>
}
