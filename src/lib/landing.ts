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
  foto?: string;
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

// Nichos exibidos nos cards da home (os demais seguem no restante da aplicação)
const homeHiddenSlugs = new Set([
  "pizzaria",
  "acaiteria",
  "roupas",
  "fotografia",
  "imobiliaria",
  "automotivo",
]);

export const homeNiches: LandingNiche[] = niches.filter(
  (niche) => !homeHiddenSlugs.has(niche.slug),
);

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
  {
    nome: "Rafael T.",
    foto: "/depoimentos/rafael-t.jpg",
    nicho: "Hamburgueria",
    cidade: "São Paulo, SP",
    texto:
      "O combo novo saiu com cara de campanha grande. Postei no almoço e o delivery bombou no mesmo dia.",
  },
  {
    nome: "Juliana M.",
    foto: "/depoimentos/juliana-m.jpg",
    nicho: "Doceria",
    cidade: "Fortaleza, CE",
    texto:
      "Eu não sabia nem abrir o Canva direito. Copiei o comando, juntei a foto do bolo e pronto: arte de confeitaria chique.",
  },
  {
    nome: "Bruno A.",
    foto: "/depoimentos/bruno-a.jpg",
    nicho: "Calçados",
    cidade: "Curitiba, PR",
    texto:
      "Tênis parado no estoque virou anúncio em minutos. A foto era de celular, o resultado parecia de vitrine de shopping.",
  },
  {
    nome: "Fernanda L.",
    foto: "/depoimentos/fernanda-l.jpg",
    nicho: "Estética e Beleza",
    cidade: "Salvador, BA",
    texto:
      "Os comandos de antes e depois são perfeitos pro meu Instagram. Cliente agenda pelo direct toda semana.",
  },
  {
    nome: "Carlos E.",
    foto: "/depoimentos/carlos-e.jpg",
    nicho: "Saúde",
    cidade: "Brasília, DF",
    texto:
      "Clínica pequena não tem verba pra agência. Com a NichoPro eu mesmo faço os posts e mantenho o padrão profissional.",
  },
  {
    nome: "Aline P.",
    foto: "/depoimentos/aline-p.jpg",
    nicho: "Acessórios",
    cidade: "Florianópolis, SC",
    texto:
      "Minhas bolsas ganharam cenário de editorial. O feed ficou bonito e as vendas pelo WhatsApp aumentaram.",
  },
  {
    nome: "Thiago R.",
    foto: "/depoimentos/thiago-r.jpg",
    nicho: "Hamburgueria",
    cidade: "Goiânia, GO",
    texto:
      "Troquei o designer que demorava três dias por um comando de dois minutos. Não volto atrás.",
  },
  {
    nome: "Mariana S.",
    foto: "/depoimentos/mariana-s.jpg",
    nicho: "Doceria",
    cidade: "Porto Alegre, RS",
    texto:
      "Coleção de Dia das Mães pronta antes da concorrência pensar. Esgotei as encomendas na primeira semana.",
  },
  {
    nome: "Lucas F.",
    foto: "/depoimentos/lucas-f.jpg",
    nicho: "Calçados",
    cidade: "Manaus, AM",
    texto:
      "Cada modelo novo que chega, já gero a arte no mesmo dia. Loja sempre com novidade no feed.",
  },
  {
    nome: "Beatriz C.",
    foto: "/depoimentos/beatriz-c.jpg",
    nicho: "Estética e Beleza",
    cidade: "João Pessoa, PB",
    texto:
      "O prompt preserva meu trabalho de verdade: a unha sai igualzinha, só o cenário fica profissional.",
  },
  {
    nome: "Rodrigo N.",
    foto: "/depoimentos/rodrigo-n.jpg",
    nicho: "Saúde",
    cidade: "Vitória, ES",
    texto:
      "Post de campanha de vacinação com visual limpo e confiável. Paciente elogia e compartilha.",
  },
  {
    nome: "Camila D.",
    foto: "/depoimentos/camila-d.jpg",
    nicho: "Acessórios",
    cidade: "Natal, RN",
    texto:
      "Relógio com fundo de luxo sem eu gastar um real com ensaio fotográfico. Surreal de bom.",
  },
  {
    nome: "Felipe G.",
    foto: "/depoimentos/felipe-g.jpg",
    nicho: "Hamburgueria",
    cidade: "Belém, PA",
    texto:
      "A foto do smash era simples, o anúncio ficou nível franquia grande. Cliente novo todo fim de semana.",
  },
  {
    nome: "Larissa V.",
    foto: "/depoimentos/larissa-v.jpg",
    nicho: "Doceria",
    cidade: "Maceió, AL",
    texto:
      "Brigadeiro gourmet com arte gourmet. Comecei a cobrar mais caro e ninguém reclamou.",
  },
  {
    nome: "André B.",
    foto: "/depoimentos/andre-b.jpg",
    nicho: "Calçados",
    cidade: "Campo Grande, MS",
    texto:
      "Uso no celular mesmo, entre um cliente e outro. Cinco minutos e o post do dia tá pronto.",
  },
  {
    nome: "Vanessa H.",
    foto: "/depoimentos/vanessa-h.jpg",
    nicho: "Estética e Beleza",
    cidade: "Teresina, PI",
    texto:
      "Antes eu travava pensando no que postar. Agora escolho o comando e a ideia já vem pronta.",
  },
  {
    nome: "Marcos J.",
    foto: "/depoimentos/marcos-j.jpg",
    nicho: "Saúde",
    cidade: "Aracaju, SE",
    texto:
      "Farmácia de bairro com post de rede grande. O bairro inteiro percebeu a diferença.",
  },
  {
    nome: "Priscila O.",
    foto: "/depoimentos/priscila-o.jpg",
    nicho: "Acessórios",
    cidade: "São Luís, MA",
    texto:
      "Óculos de sol com cenário de praia perfeito, sem sair da loja. Vendeu no mesmo dia do post.",
  },
  {
    nome: "Gustavo W.",
    foto: "/depoimentos/gustavo-w.jpg",
    nicho: "Hamburgueria",
    cidade: "Cuiabá, MT",
    texto:
      "O ticket do prompt já vem com luz, cenário e texto pensados. É só colar e gerar.",
  },
  {
    nome: "Renata K.",
    foto: "/depoimentos/renata-k.jpg",
    nicho: "Doceria",
    cidade: "João Pessoa, PB",
    texto:
      "Meu bolo de pote virou produto premium no Instagram. Encomenda dobrou em um mês.",
  },
];
