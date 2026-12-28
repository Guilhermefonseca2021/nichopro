export type LandingNiche = {
  slug: string;
  name: string;
  count: number;
  image: string;
  keywords: string[];
};

export type LandingSeason = {
  slug: string;
  title: string;
  text: string;
  image: string;
};

export type AntesDepoisExemplo = {
  slug: string;
  nome: string;
  antes: string;
  depois: string;
};

export type LandingStep = {
  title: string;
  text: string;
};

export type LandingFaq = {
  question: string;
  answer: string;
};

export type LandingDepoimento = {
  nome: string;
  nicho: string;
  cidade: string;
  texto: string;
  destaque?: boolean;
};

export type LandingPlan = {
  id: "mensal" | "anual";
  name: string;
  highlighted: boolean;
  oldPrice: string;
  price: string;
  period: string;
  badge?: string;
  detail: string;
  items: string[];
  cta: string;
  href: string;
};

const IMG = "/landing";

export const niches: LandingNiche[] = [
  {
    slug: "hamburgueria",
    name: "Hamburgueria",
    count: 138,
    image: `${IMG}/hamburgueria.jpg`,
    keywords: ["hamburguer", "burger", "lanche", "lanchonete", "fast food"],
  },
  {
    slug: "pizzaria",
    name: "Pizzaria",
    count: 102,
    image: `${IMG}/pizzaria.jpg`,
    keywords: ["pizza", "delivery", "calabresa", "marguerita"],
  },
  {
    slug: "acaiteria",
    name: "Açaiteria",
    count: 50,
    image: `${IMG}/acaiteria.jpg`,
    keywords: ["acai", "sorvete", "gelato", "milkshake"],
  },
  {
    slug: "doceria",
    name: "Doceria",
    count: 43,
    image: `${IMG}/doceria.jpg`,
    keywords: ["doce", "bolo", "confeitaria", "candy", "brigadeiro"],
  },
  {
    slug: "roupas",
    name: "Roupas",
    count: 60,
    image: `${IMG}/roupas.jpg`,
    keywords: ["roupa", "moda", "loja de roupa", "vestuario", "boutique"],
  },
  {
    slug: "calcados",
    name: "Calçados",
    count: 30,
    image: `${IMG}/calcados.jpg`,
    keywords: ["calcado", "sapato", "tenis", "sandalia", "bota"],
  },
  {
    slug: "acessorios",
    name: "Acessórios",
    count: 24,
    image: `${IMG}/acessorios.jpg`,
    keywords: ["acessorio", "bijuteria", "bolsa", "relogio", "oculos"],
  },
  {
    slug: "fotografia",
    name: "Fotografia",
    count: 50,
    image: `${IMG}/fotografia.jpg`,
    keywords: ["foto", "fotografo", "ensaio", "casamento"],
  },
  {
    slug: "estetica",
    name: "Estética e Beleza",
    count: 45,
    image: `${IMG}/estetica.jpg`,
    keywords: ["estetica", "beleza", "salao", "cabelo", "unha", "maquiagem", "sobrancelha"],
  },
  {
    slug: "saude",
    name: "Saúde",
    count: 35,
    image: `${IMG}/saude.jpg`,
    keywords: ["saude", "clinica", "dentista", "medico", "farmacia", "fisioterapia"],
  },
  {
    slug: "imobiliaria",
    name: "Imobiliária",
    count: 28,
    image: `${IMG}/imobiliaria.jpg`,
    keywords: ["imovel", "imobiliaria", "casa", "apartamento", "corretor"],
  },
  {
    slug: "automotivo",
    name: "Automotivo",
    count: 25,
    image: `${IMG}/automotivo.jpg`,
    keywords: ["carro", "automotivo", "oficina", "moto", "auto center", "lavagem"],
  },
];

export function getNiche(slug: string): LandingNiche {
  const niche = niches.find((item) => item.slug === slug);
  if (!niche) throw new Error(`Nicho não encontrado: ${slug}`);
  return niche;
}

export const seasonal: LandingSeason[] = [
  {
    slug: "natal",
    title: "Natal",
    text: "Artes natalinas prontas antes da data chegar",
    image: `${IMG}/natal.jpg`,
  },
  {
    slug: "ano-novo",
    title: "Ano Novo",
    text: "Campanhas de virada para o seu nicho",
    image: `${IMG}/ano-novo.jpg`,
  },
  {
    slug: "carnaval",
    title: "Carnaval",
    text: "Comandos de folia e promoções de verão",
    image: `${IMG}/carnaval.jpg`,
  },
  {
    slug: "dia-das-maes",
    title: "Dia das Mães",
    text: "Coleções emocionais que vendem presente",
    image: `${IMG}/dia-das-maes.jpg`,
  },
];

export const antesDepoisExemplos: AntesDepoisExemplo[] = [
  {
    slug: "burger",
    nome: "Hambúrguer clássico",
    antes: `${IMG}/burger-antes.jpg`,
    depois: `${IMG}/burger-depois.jpg`,
  },
  {
    slug: "double",
    nome: "Double burger",
    antes: `${IMG}/double-antes.jpg`,
    depois: `${IMG}/double-depois.jpg`,
  },
  {
    slug: "molho",
    nome: "Molho que ultrapassa a tela",
    antes: `${IMG}/molho-antes.jpg`,
    depois: `${IMG}/molho-depois.jpg`,
  },
];

export const promptDestaque = {
  niche: "Hamburgueria",
  text: "Fotografia publicitária do hambúrguer da foto original sobre tábua de madeira, fundo vermelho, tipografia retrô ao fundo e luz de estúdio suave. Preserve a forma, as camadas e as cores do produto.",
};

export const steps: LandingStep[] = [
  {
    title: "Escolha seu nicho",
    text: "São 14 especialidades com comandos prontos para o seu tipo de negócio. Busque pelo nome ou navegue pelos nichos.",
  },
  {
    title: "Copie o prompt",
    text: "Um toque no botão de copiar. O comando já vem com cenário, luz, enquadramento e texto pensados para o seu produto.",
  },
  {
    title: "Cole na sua IA favorita",
    text: "ChatGPT, Gemini ou a que você preferir. Junte a foto do seu produto e gere o anúncio, com o produto preservado.",
  },
];

export const faqs: LandingFaq[] = [
  {
    question: "Preciso saber design?",
    answer:
      "Não. Você só escolhe o comando do seu nicho, copia o prompt e junta a foto do seu produto. A direção de arte já está escrita no prompt.",
  },
  {
    question: "O produto muda na arte?",
    answer:
      "Não. Os prompts são escritos para preservar formato, cor, textura, rótulo e logo do seu produto. Muda o cenário, a luz e o design ao redor.",
  },
  {
    question: "Para quais negócios serve?",
    answer:
      "Hamburgueria, pizzaria, açaiteria, doceria, lojas de roupas, calçados e acessórios, fotografia, estética, saúde, imobiliária e automotivo.",
  },
  {
    question: "Vocês geram a imagem para mim?",
    answer:
      "Hoje a NichoPro entrega os prompts prontos e testados. Você copia o comando e gera a imagem na IA da sua preferência, junto com a foto do seu produto. Estamos trabalhando para, em breve, você gerar a arte direto aqui dentro do site.",
  },
  {
    question: "Preciso pagar uma IA à parte?",
    answer:
      "Os prompts funcionam nas IAs mais usadas, inclusive nas versões gratuitas. O resultado pode variar conforme a IA e o plano que você usa — por isso cada comando já vem testado com a imagem de exemplo na biblioteca.",
  },
  {
    question: "Como recebo o acesso?",
    answer:
      "Após a assinatura, seu login é liberado e você entra direto na biblioteca, pelo celular ou computador.",
  },
];

export const plans: LandingPlan[] = [
  {
    id: "mensal",
    name: "Mensal",
    highlighted: false,
    oldPrice: "R$ 49,90",
    price: "R$ 29,90",
    period: "/mês",
    detail: "Menos de R$ 1 por dia",
    items: [
      "630 prompts em 14 especialidades",
      "Novos comandos toda semana",
      "Coleções de datas comemorativas",
      "Cancele quando quiser",
    ],
    cta: "Assinar o mensal",
    href: "/assinar?plano=mensal",
  },
  {
    id: "anual",
    name: "Anual",
    highlighted: true,
    oldPrice: "R$ 358,80",
    price: "R$ 197",
    period: "/ano",
    badge: "Economize 45%",
    detail: "Sai por cerca de R$ 16,42 por mês",
    items: [
      "Tudo do plano mensal",
      "Preço travado por 12 meses",
      "Todas as coleções do ano: Natal, Carnaval, Dia das Mães…",
      "Cancele quando quiser",
    ],
    cta: "Assinar o anual",
    href: "/assinar?plano=anual",
  },
];

export const depoimentos: LandingDepoimento[] = [
  {
    nome: "Camila R.",
    nicho: "Hamburgueria",
    cidade: "Campinas, SP",
    texto:
      "Tirei a foto do lanche no celular, colei o comando e saiu um anúncio que parece de agência. Parei de pagar designer toda semana.",
  },
  {
    nome: "Diego M.",
    nicho: "Estética",
    cidade: "Belo Horizonte, MG",
    destaque: true,
    texto:
      "Eu levava uma tarde inteira montando arte no Canva. Agora faço em minutos, com a mesma foto do antes e depois que já uso no Instagram.",
  },
  {
    nome: "Patrícia L.",
    nicho: "Doceria",
    cidade: "Recife, PE",
    texto:
      "As coleções de datas comemorativas salvam. Chega o Dia das Mães e eu já tenho os anúncios prontos, só troco a foto do bolo.",
  },
];
