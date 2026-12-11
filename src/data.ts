export type Color = { name: string; hex: string }

export type Product = {
  id: number
  slug: string
  name: string
  category: Category
  price: number
  oldPrice?: number
  photo: string
  tag?: 'Lançamento' | 'Mais amado' | 'Últimas peças' | 'Promo'
  sizes: string[]
  soldOut?: string[]
  colors: Color[]
  description: string
  details: string[]
  createdAt: number
  sales: number
}

export type Category = 'Vestidos' | 'Blusas' | 'Saias' | 'Calças e Macaquinhos' | 'Alfaiataria' | 'Acessórios'

export const categories: Category[] = ['Vestidos', 'Blusas', 'Saias', 'Calças e Macaquinhos', 'Alfaiataria', 'Acessórios']

/** Monta a URL de uma foto do Unsplash. `zoom` > 1 gera um recorte de detalhe para a galeria. */
export const img = (photo: string, width = 900, zoom = 1, focusY = 0.4) => {
  const base = `https://images.unsplash.com/photo-${photo}?auto=format&q=80&w=${width}&h=${Math.round(width * 1.3)}&fit=crop`
  return zoom === 1 ? base : `${base}&crop=focalpoint&fp-x=0.5&fp-y=${focusY}&fp-z=${zoom}`
}

export const productImages = (product: Product) => [
  img(product.photo, 1000),
  img(product.photo, 1000, 1.8, 0.35),
  img(product.photo, 1000, 2.4, 0.6),
]

const sizesPP_GG = ['PP', 'P', 'M', 'G', 'GG']
const sizes36_44 = ['36', '38', '40', '42', '44']

const c = {
  verde: { name: 'Verde oliva', hex: '#5b6b45' },
  vinho: { name: 'Vinho', hex: '#5e1f3a' },
  preto: { name: 'Preto', hex: '#1d1d1b' },
  marfim: { name: 'Marfim', hex: '#efe7d6' },
  jeans: { name: 'Jeans', hex: '#6f8fb5' },
  azul: { name: 'Azul céu', hex: '#a8bfd8' },
  vermelho: { name: 'Vermelho', hex: '#b3202a' },
  rosa: { name: 'Rosé', hex: '#e2b4a6' },
  caramelo: { name: 'Caramelo', hex: '#b9814f' },
  branco: { name: 'Branco', hex: '#fafafa' },
  floral: { name: 'Floral', hex: '#d8c2b0' },
  champagne: { name: 'Champagne', hex: '#e6d3b3' },
  marinho: { name: 'Azul-marinho', hex: '#1f2a44' },
  areia: { name: 'Areia', hex: '#d9c7ad' },
  petroleo: { name: 'Petróleo', hex: '#1f5c63' },
}

export const products: Product[] = [
  { id: 1, slug: 'vestido-siena', name: 'Vestido Siena', category: 'Vestidos', price: 789, photo: '1764265148862-7ee72a4fb367', tag: 'Lançamento', sizes: sizesPP_GG, soldOut: ['PP'], colors: [c.vinho, c.preto], description: 'Vestido longo em chiffon de seda com corpo bordado e capa fluida que acompanha cada movimento. Feito para noites inesquecíveis.', details: ['Corpo bordado à mão', 'Capa em chiffon de seda', 'Comprimento longo', 'Lavagem a seco'], createdAt: 20, sales: 40 },
  { id: 2, slug: 'vestido-lia', name: 'Vestido Lia', category: 'Vestidos', price: 459, photo: '1747396206869-75ea57b325ce', sizes: sizesPP_GG, colors: [c.areia, c.branco], description: 'Vestido reto em linho puro com decote redondo e caimento leve. Minimalista, fresco e atemporal.', details: ['100% linho', 'Bolsos laterais embutidos', 'Comprimento no joelho', 'Lavar à mão em água fria'], createdAt: 12, sales: 62 },
  { id: 3, slug: 'vestido-lirio', name: 'Vestido Lírio', category: 'Vestidos', price: 649, oldPrice: 799, photo: '1762395500105-988d1860c152', tag: 'Promo', sizes: sizesPP_GG, colors: [c.champagne, c.marfim], description: 'Vestido longo em cetim champagne com decote em V e fenda lateral. Brilho suave e caimento que desliza pelo corpo.', details: ['Fenda lateral', 'Alças finas reguláveis', 'Cetim de seda com viscose', 'Forro na parte superior'], createdAt: 9, sales: 35 },
  { id: 4, slug: 'vestido-safira', name: 'Vestido Safira', category: 'Vestidos', price: 529, photo: '1704775983143-2c83798831db', tag: 'Mais amado', sizes: sizesPP_GG, soldOut: ['GG'], colors: [c.marinho, c.preto], description: 'Slip dress midi em cetim com decote frente única e recorte enviesado. Sofisticado do jantar ao coquetel.', details: ['Corte enviesado', 'Decote frente única', 'Cetim acetinado', 'Comprimento midi'], createdAt: 5, sales: 98 },
  { id: 5, slug: 'vestido-estela', name: 'Vestido Estela', category: 'Vestidos', price: 689, photo: '1551803091-e20673f15770', tag: 'Lançamento', sizes: sizesPP_GG, colors: [c.petroleo, c.preto], description: 'Vestido longo em renda com recortes vazados na cintura. Para ocasiões especiais em que você quer brilhar.', details: ['Renda com forro', 'Mangas longas', 'Recortes laterais', 'Lavagem a seco'], createdAt: 22, sales: 18 },
  { id: 6, slug: 'vestido-iris', name: 'Vestido Íris', category: 'Vestidos', price: 699, photo: '1791215182523-8abac6b5318a', sizes: sizesPP_GG, colors: [c.marfim], description: 'Vestido longo de um ombro só em musseline drapeada. Etéreo, romântico e perfeito para casamentos ao ar livre.', details: ['Drapeado no ombro', 'Musseline de seda', 'Comprimento longo', 'Lavagem a seco'], createdAt: 14, sales: 51 },
  { id: 7, slug: 'blusa-aura', name: 'Blusa Aura', category: 'Blusas', price: 289, photo: '1738651875566-859920488d0d', tag: 'Lançamento', sizes: sizesPP_GG, colors: [c.branco], description: 'Camisa em laise de algodão com babados no peito e punhos rendados. Delicada e romântica.', details: ['Laise de algodão', 'Babados frontais', 'Punhos com renda', 'Lavar à mão'], createdAt: 21, sales: 44 },
  { id: 8, slug: 'blusa-flora', name: 'Blusa Flora', category: 'Blusas', price: 259, photo: '1786641747448-c4feb39aa940', sizes: sizesPP_GG, colors: [c.rosa], description: 'Camisa rosé em crepe fluido com mangas curtas e gola suave. Leve para o dia, chique para a noite.', details: ['Crepe de viscose', 'Botões forrados', 'Modelagem solta', 'Lavar à mão'], createdAt: 16, sales: 29 },
  { id: 9, slug: 'blusa-noite', name: 'Blusa Noite', category: 'Blusas', price: 319, photo: '1704775989365-eebfd4659a23', tag: 'Mais amado', sizes: sizesPP_GG, colors: [c.preto, c.petroleo], description: 'Blusa em cetim com mangas bufantes e costas com amarração. Brilho discreto para ocasiões especiais.', details: ['Cetim de seda com viscose', 'Mangas bufantes', 'Amarração nas costas', 'Lavagem a seco'], createdAt: 3, sales: 140 },
  { id: 10, slug: 'blusa-maya', name: 'Blusa Maya', category: 'Blusas', price: 349, photo: '1779153996913-fc2565ed7e14', tag: 'Últimas peças', sizes: sizesPP_GG, colors: [c.marfim], description: 'Blusa em renda guipir com laço no pescoço e mangas amplas. Uma peça de presença, feita para ser lembrada.', details: ['Renda guipir', 'Laço removível', 'Mangas amplas', 'Lavar à mão'], createdAt: 2, sales: 33 },
  { id: 11, slug: 'saia-amelie', name: 'Saia Amélie', category: 'Saias', price: 329, photo: '1762342685668-a76f1a57d7d1', tag: 'Mais amado', sizes: sizes36_44, colors: [c.marfim, c.rosa], description: 'Saia longa plissada em musseline com cós alto. Movimento e leveza em cada passo.', details: ['Plissado permanente', 'Cós alto com elástico', 'Musseline', 'Forro curto'], createdAt: 8, sales: 87 },
  { id: 12, slug: 'saia-terra', name: 'Saia Terra', category: 'Saias', price: 359, photo: '1785392052512-863e202436f7', sizes: sizes36_44, colors: [c.caramelo, c.preto], description: 'Saia midi evasê em lã fria com cintura alta. Elegância clássica para o dia a dia.', details: ['Cintura alta', 'Zíper lateral invisível', 'Lã fria com viscose', 'Comprimento midi'], createdAt: 11, sales: 22 },
  { id: 13, slug: 'saia-clara', name: 'Saia Clara', category: 'Saias', price: 249, oldPrice: 319, photo: '1762342676026-09e25daaf607', tag: 'Promo', sizes: sizes36_44, soldOut: ['36'], colors: [c.branco], description: 'Saia midi plissada branca com cós de cetim. Fresca, feminina e fácil de combinar.', details: ['Cós em cetim', 'Pregas fixas', 'Tecido: musseline', 'Forro interno'], createdAt: 6, sales: 41 },
  { id: 14, slug: 'calca-noa', name: 'Calça Noa', category: 'Calças e Macaquinhos', price: 399, photo: '1772987311922-1f2a837bcf59', sizes: sizes36_44, colors: [c.preto, c.marinho], description: 'Calça pantalona de cintura alta com fendas frontais. Alonga a silhueta com sofisticação.', details: ['Cintura alta', 'Fendas frontais', 'Crepe de alfaiataria', 'Lavagem a seco'], createdAt: 13, sales: 37 },
  { id: 15, slug: 'conjunto-terra', name: 'Conjunto Terra', category: 'Calças e Macaquinhos', price: 549, photo: '1745834311248-f19d424c5398', tag: 'Lançamento', sizes: sizesPP_GG, colors: [c.caramelo, c.areia], description: 'Conjunto de colete e calça pantalona em tom terroso. Moderno, elegante e fácil de usar separado.', details: ['Colete com botões', 'Calça pantalona', 'Linho com viscose', 'Vendido como conjunto'], createdAt: 23, sales: 26 },
  { id: 16, slug: 'calca-ana', name: 'Calça Ana', category: 'Calças e Macaquinhos', price: 339, photo: '1595331187203-594837c3c13c', sizes: sizes36_44, colors: [c.rosa, c.areia], description: 'Calça wide leg em tom rosé com pregas frontais. Fluida, confortável e muito feminina.', details: ['Pregas frontais', 'Cintura alta', 'Tecido: crepe leve', 'Bolsos laterais'], createdAt: 10, sales: 30 },
  { id: 17, slug: 'blazer-verona', name: 'Blazer Verona', category: 'Alfaiataria', price: 899, photo: '1590873802674-55bb8f947bc5', tag: 'Lançamento', sizes: sizesPP_GG, colors: [c.areia, c.caramelo], description: 'Blazer alongado de alfaiataria com ombros estruturados. Vendido junto com a calça reta do mesmo tecido.', details: ['Forro em cetim', 'Lapela clássica', 'Acompanha calça', 'Lavagem a seco'], createdAt: 24, sales: 15 },
  { id: 18, slug: 'blazer-aurora', name: 'Blazer Aurora', category: 'Alfaiataria', price: 749, oldPrice: 869, photo: '1571513722275-4b41940f54b8', tag: 'Promo', sizes: sizesPP_GG, colors: [c.marfim], description: 'Blazer marfim com lapela de cetim e botão único. Sofisticado e feminino, do trabalho ao evento.', details: ['Lapela em cetim', 'Botão único', 'Forro em cetim', 'Lavagem a seco'], createdAt: 7, sales: 20 },
  { id: 19, slug: 'blazer-mel', name: 'Blazer Mel', category: 'Alfaiataria', price: 659, photo: '1697663426683-530277eb4fbd', sizes: sizesPP_GG, colors: [c.areia, c.caramelo], description: 'Blazer oversized em tom areia com caimento macio. Elegância descomplicada para todas as estações.', details: ['Modelagem oversized', 'Bolsos com aba', 'Lã fria', 'Lavagem a seco'], createdAt: 4, sales: 28 },
  { id: 20, slug: 'bolsa-lua', name: 'Bolsa Lua', category: 'Acessórios', price: 489, photo: '1682031215004-161c99d5b225', tag: 'Lançamento', sizes: ['Único'], colors: [c.petroleo], description: 'Bolsa estruturada em couro com textura croco e alça de mão. Acompanha alça transversal removível.', details: ['Couro com textura croco', 'Alça transversal removível', 'Forro interno com bolso', 'Medidas: 24 × 18 × 10 cm'], createdAt: 19, sales: 24 },
]

export const categoryCovers: Record<Category, string> = {
  Vestidos: '1762395500105-988d1860c152',
  Blusas: '1738651875566-859920488d0d',
  Saias: '1762343039457-3f8ae1f9b063',
  'Calças e Macaquinhos': '1772987311922-1f2a837bcf59',
  Alfaiataria: '1571513722275-4b41940f54b8',
  Acessórios: '1682031215004-161c99d5b225',
}

export const findProduct = (slug: string) => products.find((product) => product.slug === slug)

export const lifestyle = {
  store: img('1791300997512-d222760c2721', 1000),
}
