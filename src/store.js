import { create } from 'zustand'
import { pulseWarp } from './flight'

// intro -> entering -> system (o "sistema" é a rolagem inteira: sistema solar,
// travessia e painel final — não há mais fases de aproximar/entrar num planeta).
export const useApp = create((set, get) => ({
  phase: 'intro',

  enter: () => {
    if (get().phase !== 'intro') return
    set({ phase: 'entering' })
    pulseWarp(0.85, 1500)
    setTimeout(() => set({ phase: 'system' }), 2400)
  },
}))
