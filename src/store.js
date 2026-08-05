import { create } from 'zustand'
import { pulseWarp, pulseApproach } from './flight'

// intro -> entering -> system (o "sistema" é a rolagem inteira: sistema solar,
// travessia e painel final — não há mais fases de aproximar/entrar num planeta).
//
// A sequência de "entering" (ver Intro.jsx/index.css pros tempos exatos):
// o cubo se abre em pedaços (~0,9s) → um zoom rápido fecha a tela em preto
// (~0,85–1,2s) → segura escuro → a tela clareia revelando o sistema. Esse
// clarear dura os mesmos 2,4s que a câmera leva pra se aproximar
// (pulseApproach dispara junto, no início do clarão) — o sistema não
// aparece de repente enquanto a câmera ainda voa por trás; os dois chegam
// juntos. A dobra espacial (pulseWarp) também dispara nesse instante, não
// no momento da quebra — lá ela ficaria escondida atrás da tela escurecendo
// e já teria sumido bem antes do clarão revelar qualquer coisa.
export const useApp = create((set, get) => ({
  phase: 'system', // DEBUG TEMPORÁRIO — reverter para 'intro'

  enter: () => {
    if (get().phase !== 'intro') return
    set({ phase: 'entering' })
    setTimeout(() => {
      pulseWarp(0.85, 1900)
      pulseApproach()
    }, 2000)
    setTimeout(() => set({ phase: 'system' }), 4450)
  },
}))

// Estado global e minúsculo pro modal de tecnologia: os botões que abrem
// ele moram bem fundo na árvore (PlanetIcons, dentro do Canvas 3D), mas o
// modal em si é DOM comum, renderizado no nível do App — uma store é mais
// simples do que carregar callback por 3-4 camadas de props.
export const useTechModal = create((set) => ({
  activeTech: null,
  openTech: (key) => set({ activeTech: key }),
  closeTech: () => set({ activeTech: null }),
}))

if (import.meta.env.DEV) {
  window.__techModal = useTechModal
}
