import { useEffect, useState } from 'react'

// Mesmo limiar do resto do CSS responsivo (index.css, @media max-width:820px)
// — usado nos poucos lugares onde o layout muda de ESTRUTURA, não só de
// tamanho, e por isso não dá pra resolver só com @media. Caso principal: o
// palco de "zoom através" (ZoomTransition.jsx) prende o conteúdo numa janela
// de 100vh com overflow:hidden, o que só funciona quando o conteúdo cabe
// inteiro numa tela parada — verdade no desktop, mas no celular as colunas
// empilham e o conteúdo de cada tela facilmente passa de 1900px de altura
// contra ~800px de viewport, cortando mais da metade pra fora. Abaixo do
// limiar, o palco vira rolagem normal (ver Page.jsx/ZoomTransition.jsx).
const QUERY = '(max-width: 820px)'

export function useIsCompact() {
  const [compact, setCompact] = useState(() => typeof window !== 'undefined' && window.matchMedia(QUERY).matches)

  useEffect(() => {
    const mql = window.matchMedia(QUERY)
    const onChange = () => setCompact(mql.matches)
    onChange()
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  return compact
}
