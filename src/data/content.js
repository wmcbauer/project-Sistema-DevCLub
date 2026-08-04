export const CONTENT = {
  aulas: {
    intro:
      'As formações oficiais do DevClub: mais de 1.000 aulas e 1.100 horas de conteúdo, direto ao ponto. São mais de 100 projetos práticos nas trilhas de Front-end, Back-end, Full Stack e Mobile, além do MBA em Inteligência Artificial reconhecido pelo MEC.',
    label: 'Formações',
    items: [
      { title: 'Formação Fullstack JavaScript', meta: '+1000 aulas · +1100h', desc: 'Do front-end com React ao back-end com Node.js, bancos de dados e deploy.', progress: 63 },
      { title: 'Formação Front-end', meta: 'React na prática', desc: 'Interfaces modernas e aplicações web performáticas.', progress: 100 },
      { title: 'Formação Back-end', meta: 'Node.js na prática', desc: 'APIs robustas e escaláveis para produtos reais.', progress: 30 },
      { title: 'Formação Mobile', meta: 'React Native', desc: 'Apps nativos para iOS e Android com uma base de código só.', progress: 12 },
      { title: 'MBA em Inteligência Artificial', meta: 'Reconhecido pelo MEC', desc: 'Certificação internacional com foco em estratégia e aplicação prática.', progress: 0 },
      { title: 'Pós-graduação FullStack', meta: 'Certificado MEC', desc: 'Aprofundamento acadêmico para quem já atua na área.', progress: 0 },
    ],
  },
  agenda: {
    intro:
      'Aulas ao vivo, mentorias de carreira e desafios semanais — o calendário que mantém sua evolução em movimento. Suporte vitalício e plantão de dúvidas todos os dias, pra você nunca travar sozinho no código.',
    label: 'Próximos eventos',
    items: [
      { title: 'Live: Code Review ao vivo', meta: 'Terça · 20h00', desc: 'Traga seu projeto e receba review em tempo real.', tag: 'Ao vivo' },
      { title: 'Mentoria de Carreira', meta: 'Quinta · 19h30', desc: 'Currículo, LinkedIn e como se posicionar como dev júnior.', tag: 'Mentoria' },
      { title: 'Desafio Semanal #42', meta: 'Sexta · 09h00', desc: 'Um problema novo de algoritmos, entrega até domingo.', tag: 'Desafio' },
      { title: 'Hackathon DevClub', meta: '14 a 16 de agosto', desc: '48 horas construindo em equipe. Inscrições abertas.', tag: 'Evento' },
      { title: 'Plantão de Dúvidas', meta: 'Todo dia · 18h00', desc: 'Sala aberta com instrutores para destravar seu código.', tag: 'Aberto' },
    ],
  },
  comunidade: {
    intro:
      'Ninguém evolui sozinho: a comunidade é um dos pontos mais fortes da formação, com uma rede ativa de alunos trocando conhecimento e se ajudando todos os dias. Escolha um canal, entre na conversa e construa o networking que também abre portas no mercado.',
    label: 'Canais',
    items: [
      { title: '#apresentacoes', meta: '2.4k membros', desc: 'Chegou agora? Conta de onde você veio e o que quer construir.' },
      { title: '#duvidas-javascript', meta: '186 mensagens hoje', desc: 'O canal mais movimentado do servidor.' },
      { title: '#mostre-seu-projeto', meta: '312 projetos', desc: 'Publique o que você construiu e receba feedback da galera.' },
      { title: '#vagas-indicacoes', meta: '48 indicações no mês', desc: 'Membros indicando membros direto para as empresas.' },
      { title: '#duplas-de-estudo', meta: '92 duplas ativas', desc: 'Encontre alguém no mesmo módulo que você para estudar junto.' },
    ],
  },
  vagas: {
    intro:
      'Empresas como Nubank, iFood, Mercado Livre, TOTVS e Stone já contrataram alunos formados pelo DevClub. Com 95% de empregabilidade entre quem conclui a formação, o caminho vai do primeiro estágio até vagas sênior acima de R$ 12 mil.',
    label: 'Vagas abertas',
    items: [
      { title: 'Dev Front-end Júnior', meta: 'Remoto · CLT · R$ 4k – 6k', desc: 'React, TypeScript e consumo de APIs REST.', tag: 'Júnior' },
      { title: 'Dev Full-stack Pleno', meta: 'Remoto · PJ · R$ 8k – 12k', desc: 'Node, React e Postgres em produto de alto tráfego.', tag: 'Pleno' },
      { title: 'Dev Back-end Sênior', meta: 'Remoto · CLT · +R$ 12k', desc: 'Arquitetura, mentoria de time e decisões técnicas.', tag: 'Sênior' },
      { title: 'Estágio em Desenvolvimento', meta: 'Híbrido · SP · R$ 2.200', desc: 'Para quem está no meio da trilha e quer o primeiro contato.', tag: 'Estágio' },
      { title: 'Freela: Landing page', meta: 'Projeto · R$ 1.800', desc: 'Entrega em 2 semanas, ideal para montar portfólio.', tag: 'Freela' },
    ],
  },
  suporte: {
    intro:
      'Dúvidas sobre acesso, pagamento ou garantia? Respostas rápidas, sem burocracia. Acesso de 12 meses a todo o conteúdo, pagamento seguro via Hotmart (cartão, boleto, PIX ou PayPal) e garantia incondicional de 7 dias.',
    label: 'Canais de ajuda',
    items: [
      { title: 'Garantia de 7 dias', meta: 'Reembolso incondicional', desc: 'Não gostou? Devolvemos 100% do investimento, sem perguntas.' },
      { title: 'Formas de pagamento', meta: 'Via Hotmart', desc: 'Cartão de crédito, boleto, PIX ou PayPal — 100% seguro.' },
      { title: 'Acesso por 12 meses', meta: 'Todo o conteúdo liberado', desc: 'Inclui as atualizações e novos módulos lançados no período.' },
      { title: 'Certificados', meta: 'FAQ', desc: 'Como emitir, validar e adicionar ao LinkedIn.' },
      { title: 'Falar com um instrutor', meta: 'Suporte vitalício', desc: 'Atendimento humano para destravar dúvidas de conteúdo.' },
    ],
  },
}

// Tags curtas por seção, no formato dos chips de categoria de um portfólio
// (tipo "Sports · Brand activation · 3D"). O texto principal do cartão vem do
// `intro` que já existe em CONTENT — não duplica.
export const CHAPTER_TAGS = {
  sol: ['Nubank', 'iFood', 'Mercado Livre'],
  aulas: ['Front-end', 'Back-end', 'Mobile'],
  agenda: ['Aulas ao vivo', 'Mentorias', 'Desafios'],
  comunidade: ['Discord', 'Duplas de estudo', 'Feedback'],
  vagas: ['Júnior', 'Pleno', 'Sênior'],
  suporte: ['FAQ', 'Garantia', 'Pagamento'],
}

// `tone` já vem resolvido em vez de derivar da label: gerar slug de "Correção"
// exigiria tirar acento, e a cor da etiqueta não deveria depender do texto.
export const UPDATES = [
  {
    date: '28 jul',
    tag: 'Novidade',
    tone: 'novidade',
    title: 'Módulo de TypeScript no ar',
    desc: '14 aulas cobrindo tipos, generics e integração com React.',
  },
  {
    date: '21 jul',
    tag: 'Melhoria',
    tone: 'melhoria',
    title: 'Player com marcação de trechos',
    desc: 'Dá para salvar pontos da aula e voltar neles pela barra lateral.',
  },
  {
    date: '15 jul',
    tag: 'Novidade',
    tone: 'novidade',
    title: 'Certificados por módulo',
    desc: 'Cada trilha concluída emite o seu, sem esperar o curso inteiro.',
  },
  {
    date: '09 jul',
    tag: 'Correção',
    tone: 'correcao',
    title: 'Progresso não salvava no Safari',
    desc: 'Aulas assistidas voltavam a aparecer como pendentes. Resolvido.',
  },
]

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
