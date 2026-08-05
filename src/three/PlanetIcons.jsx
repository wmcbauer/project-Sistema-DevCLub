import { Html } from '@react-three/drei'
import { useTechModal } from '../store'

// Ícones decorativos de tecnologia, ancorados nos "cantos" do planeta.
// Não são os logos oficiais de cada tecnologia — são glifos simples,
// desenhados na paleta de cor de cada card real do site do DevClub
// (devclub.com.br/figma/card-frontend.svg, card-backend.svg etc.), que
// ficariam borrados/ilegíveis se apenas encolhidos pro tamanho de um badge.
export const TECH_ICONS = {
  react: {
    label: 'React.js',
    color: '#32B4C2',
    glow: '#52E6F8',
    desc: 'Biblioteca JavaScript pra construir interfaces por componentes reutilizáveis. É a base da trilha de Front-end do DevClub — a mesma usada em produção por Nubank, iFood e Mercado Livre.',
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
        <ellipse cx="12" cy="12" rx="10" ry="4.2" stroke="currentColor" strokeWidth="1.4" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" stroke="currentColor" strokeWidth="1.4" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" stroke="currentColor" strokeWidth="1.4" transform="rotate(120 12 12)" />
        <circle cx="12" cy="12" r="2.1" fill="currentColor" />
      </svg>
    ),
  },
  node: {
    label: 'Node.js',
    color: '#39D353',
    glow: '#46FF65',
    desc: 'Ambiente que roda JavaScript fora do navegador, direto no servidor. É o motor por trás da trilha de Back-end — APIs, bancos de dados e serviços escaláveis, tudo na mesma linguagem do front.',
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
        <path d="M12 2.5 20.5 7.5V16.5L12 21.5 3.5 16.5V7.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M12 8V16M9 13.5 12 16 15 13.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  js: {
    label: 'JavaScript ES6+',
    color: '#F7E018',
    glow: '#FFF069',
    desc: 'A linguagem que sustenta toda a jornada DevClub, do primeiro fundamento ao projeto mais avançado. ES6+ traz recursos modernos — arrow functions, classes, módulos — que todo dev usa no dia a dia.',
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
        <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M9 8v6.2c0 1.4-.9 2-2 1.7M13 8c-1.6-.5-3 .2-3 1.5s1.2 1.6 2.4 2c1.4.5 2.6 1 2.4 2.4-.2 1.3-1.7 1.8-3.3 1.4"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  mobile: {
    label: 'Mobile',
    color: '#2E45B7',
    glow: '#536FFF',
    desc: 'Com React Native, o mesmo conhecimento de React vira apps nativos de verdade — pra iOS e Android, numa base de código só. A trilha Mobile leva quem já manja o front pro universo dos aplicativos.',
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
        <rect x="6.5" y="2.5" width="11" height="19" rx="2.4" stroke="currentColor" strokeWidth="1.4" />
        <path d="M10.5 18.5h3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    ),
  },
  ia: {
    label: 'Inteligência Artificial',
    color: '#61B2CD',
    glow: '#62D8FF',
    desc: 'O MBA em Inteligência Artificial do DevClub é reconhecido pelo MEC, com certificação internacional. Foco em estratégia e aplicação prática — pra quem já programa e quer se diferenciar no mercado.',
    icon: (
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none">
        <circle cx="12" cy="12" r="2.3" fill="currentColor" />
        <circle cx="12" cy="4" r="1.6" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="19" cy="16" r="1.6" stroke="currentColor" strokeWidth="1.3" />
        <circle cx="5" cy="16" r="1.6" stroke="currentColor" strokeWidth="1.3" />
        <path d="M12 6.3V10M13.6 13.2 17.6 15.3M10.4 13.2 6.4 15.3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    ),
  },
}

// Posições fixas ao redor do centro do planeta, no espaço local do pivot
// (mesmo referencial da malha da esfera) — cada índice cai num "canto"
// diferente, escalado pelo raio do planeta pra sempre flutuar logo fora
// da superfície, não importa o tamanho do corpo.
const CORNER_OFFSETS = [
  [1.05, 0.8, 0.5],
  [-1.05, 0.85, -0.4],
  [0.95, -0.8, -0.6],
  [-0.9, -0.75, 0.65],
  [0, 1.15, 0.05],
]

// A opacidade acompanha a mesma variável CSS que acende o cartão de texto
// do capítulo (--chapter-<id>, escrita por Page.jsx a cada frame de
// rolagem) — sobem juntos quando a câmera se aproxima, mas ficam visíveis
// (mais discretos) mesmo fora da janela do capítulo, já que o planeta em si
// está sempre em cena. Cada badge é um botão de verdade: um clique abre o
// TechModal (estado global em store.js) com a explicação da tecnologia —
// por isso `pointerEvents: 'auto'` aqui, ao contrário do resto da cena 3D,
// que deixa os cliques atravessarem até o scroll.
//
// Sem `occlude`: a prop existe no drei pra esconder o ícone quando ele fica
// atrás do planeta (raycasting contra a malha), mas com o ícone tão perto
// da própria esfera que ele testa, o cálculo erra com frequência e o drei
// aplica `display: none` no elemento — matando o clique junto com a
// visibilidade. Perde-se o efeito sutil de "esconder atrás do planeta",
// mas os botões ficam sempre clicáveis.
export function PlanetIcons({ keys, radius, chapterId }) {
  const openTech = useTechModal((s) => s.openTech)

  return keys.map((key, i) => {
    const tech = TECH_ICONS[key]
    if (!tech) return null
    const [ox, oy, oz] = CORNER_OFFSETS[i % CORNER_OFFSETS.length]

    return (
      <Html key={key} position={[ox * radius, oy * radius, oz * radius]} center style={{ pointerEvents: 'auto' }}>
        <button
          type="button"
          className="planet-tech-icon"
          title={tech.label}
          aria-label={`Sobre ${tech.label}`}
          // onPointerDown, não onClick: a câmera respira o tempo todo (mesmo
          // parada no scroll — ver o seno em CameraRig.jsx), então a posição
          // na tela deste botão muda a cada frame. O "click" nativo do
          // navegador só dispara se mousedown e mouseup caírem sobre o MESMO
          // elemento parado; como ele nunca para, o click nunca casava.
          // pointerdown dispara na hora, sem depender de onde o "up" cai.
          onPointerDown={(e) => {
            e.stopPropagation()
            openTech(key)
          }}
          onClick={() => openTech(key)}
          style={{
            '--tic-color': tech.color,
            '--tic-glow': tech.glow,
            opacity: `calc(0.4 + var(--chapter-${chapterId}, 0) * 0.6)`,
          }}
        >
          {tech.icon}
        </button>
      </Html>
    )
  })
}
