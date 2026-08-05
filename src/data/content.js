// Texto de cada capítulo durante a travessia 3D (Page.jsx lê CONTENT[id].intro
// pro parágrafo do cartão flutuante de cada planeta).
export const CONTENT = {
  aulas: {
    intro:
      'As formações oficiais do DevClub: mais de 1.000 aulas e 1.100 horas de conteúdo, direto ao ponto. São mais de 100 projetos práticos nas trilhas de Front-end, Back-end, Full Stack e Mobile, além do MBA em Inteligência Artificial reconhecido pelo MEC.',
  },
  tecnologias: {
    intro:
      'O arsenal que você domina na jornada DevClub: React.js e TypeScript no front-end, Node.js no back-end, React Native no mobile e JavaScript ES6+ como base de tudo. Conteúdo sempre atualizado com o que o mercado mais exige — e o MBA em Inteligência Artificial pra quem quer ir além.',
  },
  comunidade: {
    intro:
      'Ninguém evolui sozinho: a comunidade é um dos pontos mais fortes da formação, com uma rede ativa de alunos trocando conhecimento e se ajudando todos os dias. Escolha um canal, entre na conversa e construa o networking que também abre portas no mercado.',
  },
  vagas: {
    intro:
      'Empresas como Nubank, iFood, Mercado Livre, TOTVS e Stone já contrataram alunos formados pelo DevClub. Com 95% de empregabilidade entre quem conclui a formação, o caminho vai do primeiro estágio até vagas sênior acima de R$ 12 mil.',
  },
  suporte: {
    intro:
      'Dúvidas sobre acesso, pagamento ou garantia? Respostas rápidas, sem burocracia. Acesso de 12 meses a todo o conteúdo, pagamento seguro via Hotmart (cartão, boleto, PIX ou PayPal) e garantia incondicional de 7 dias.',
  },
}

// Sobre a escola + depoimentos — texto e as três avaliações vêm do site real
// (devclub.com.br): "O DevClub é uma escola de tecnologia focada em formar
// programadores prontos para o mercado" e a seção de depoimentos com Ana
// Silva, Carlos Oliveira e Marina Santos, nota 5.0 cada uma.
export const ABOUT = {
  intro:
    'O DevClub é uma escola de tecnologia focada em formar programadores prontos para o mercado — do zero ao nível profissional. Fundado por Rodolfo Mori, hoje reúne mais de 25 mil alunos no Brasil e no mundo, com metodologia prática e reconhecimento como uma das escolas nº1 em transição de carreira para tecnologia no país.',
  testimonials: [
    {
      name: 'Ana Silva',
      role: 'Desenvolvedora Full Stack @ Tech Corp',
      rating: 5,
      text: 'O DevClub mudou minha vida! Em menos de 6 meses consegui minha primeira vaga como desenvolvedora. A metodologia prática e o suporte dos mentores fazem toda a diferença.',
    },
    {
      name: 'Carlos Oliveira',
      role: 'Front-end Developer @ StartupXYZ',
      rating: 5,
      text: 'As aulas ao vivo e os projetos práticos me prepararam para o mercado real. Hoje trabalho com React e Next.js graças ao conhecimento adquirido no DevClub.',
    },
    {
      name: 'Marina Santos',
      role: 'Back-end Engineer @ Big Tech',
      rating: 5,
      text: 'A comunidade do DevClub é incrível! Além do conhecimento técnico, fiz networking valioso que me ajudou a conseguir oportunidades incríveis na minha carreira.',
    },
  ],
}

// Time por trás das aulas. O site do DevClub só divulga um nome próprio no
// rodapé (Rodolfo Mori, fundador) — os nomes e fotos de Guilherme Soares e
// Juliana Nunes foram fornecidos à parte pra este projeto; o papel de cada
// um segue o que o site já descreve (formações técnicas, mentoria de
// carreira). Plantão de dúvidas continua sem nome/foto próprios.
export const TUTORS = {
  intro:
    'Por trás de cada aula tem gente de verdade: um time dedicado a ensinar, tirar dúvida e acompanhar sua evolução de perto — do primeiro "Hello World" até a contratação.',
  people: [
    {
      name: 'Rodolfo Mori',
      role: 'Fundador do DevClub',
      text: 'Criou o DevClub para formar programadores prontos pro mercado, do zero ao nível profissional, com uma metodologia prática e direto ao ponto.',
      image: '/assets/rodolfo-mori.png',
    },
    {
      name: 'Guilherme Soares',
      role: 'Front-end, Back-end, Mobile e IA',
      text: 'Conduz as formações técnicas com aulas objetivas e projetos reais, sempre atualizados com o que o mercado mais exige.',
      image: '/assets/guilherme-soares.png',
    },
    {
      name: 'Juliana Nunes',
      role: 'Currículo, LinkedIn e posicionamento',
      text: 'Ajuda a se posicionar como dev júnior, revisar currículo e se preparar pra entrevista — transformando aprendizado em contratação.',
      image: '/assets/juliana-nunes.png',
    },
    {
      name: 'Plantão de dúvidas',
      role: 'Suporte todo santo dia',
      text: 'Sala aberta com instrutores prontos pra destravar seu código, todos os dias — ninguém fica travado sozinho.',
    },
  ],
}

// Números públicos do DevClub (devclub.com.br): empregabilidade e faixas
// salariais que sustentam o discurso de "transformação de carreira" do
// capítulo do Sol.
export const CAREER = {
  empregabilidade: '95%',
  alunos: '+25 mil',
  nota: '4.9/5',
  faixas: [
    { nivel: 'Júnior', faixa: 'R$ 4k – R$ 6k' },
    { nivel: 'Pleno', faixa: 'R$ 8k – R$ 12k' },
    { nivel: 'Sênior', faixa: '+ R$ 12k' },
  ],
}

// Rodapé e contato — links reais do site (devclub.com.br): e-mail,
// WhatsApp e as redes sociais divulgadas no rodapé (Instagram, LinkedIn,
// YouTube, Discord).
export const CONTACT = {
  nav: ['Como funciona', 'DevClub', 'Vantagens', 'FAQ', 'Contato'],
  email: 'contato@devclub.com.br',
  whatsapp: 'https://api.whatsapp.com/send/?phone=5516990482444&text=quero%20me%20matricular&type=phone_number&app_absent=0',
  socials: [
    { name: 'instagram', href: 'https://www.instagram.com/devabordo' },
    { name: 'linkedin', href: 'https://www.linkedin.com/school/devclub-com-br' },
    { name: 'youtube', href: 'https://www.youtube.com/@DevClub-RodolfoMori' },
    { name: 'discord', href: 'https://discord.gg/devclub' },
    { name: 'whatsapp', href: 'https://api.whatsapp.com/send/?phone=5516990482444&text=quero%20me%20matricular&type=phone_number&app_absent=0' },
  ],
}
