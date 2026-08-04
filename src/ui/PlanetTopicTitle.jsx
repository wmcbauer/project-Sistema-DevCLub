/**
 * Tópico com efeito de "nascer do sol": um ponto de luz brota perto da base
 * do texto e se espalha, revelando a frase de dentro pra fora. Nada de timer
 * — o alcance da luz (--ptt-reveal) é uma referência direta à variável
 * `--chapter-<id>` que a página já escreve a cada frame de scroll, então o
 * texto acende sozinho conforme a câmera se aproxima daquele planeta/sol e
 * apaga de novo ao se afastar. Ver a regra `.planet-topic-title` em
 * index.css pro degradê em si.
 */
export function PlanetTopicTitle({
  children,
  chapterId,
  color = '#ffffff',
  side = 'left',
  as: Tag = 'span',
  className = '',
  style,
}) {
  // O ponto de origem fica na quina de baixo mais próxima do corpo celeste
  // (planeta/sol ficam sempre do lado oposto ao texto): a luz "vem" de lá.
  const originX = side === 'left' ? '92%' : '8%'

  return (
    <Tag
      className={`planet-topic-title ${className}`.trim()}
      style={{
        ...style,
        '--ptt-color': color,
        '--ptt-origin-x': originX,
        '--ptt-reveal': `var(--chapter-${chapterId}, 0)`,
      }}
    >
      {children}
    </Tag>
  )
}
