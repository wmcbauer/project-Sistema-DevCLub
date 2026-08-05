import { ZoomPiece, zoomSteps } from './ZoomPiece'

// Bloco "cabeçalho + parágrafo + grade de cartões" — mesmo formato usado
// tanto por Sobre nós (depoimentos, com estrelas) quanto por Nossos
// tutores (papéis do time, sem estrelas): só o conteúdo muda, a estrutura
// e as classes de CSS são as mesmas pras duas seções ficarem visualmente
// idênticas. Cabeçalho, texto e cada cartão alternam o lado de entrada,
// então a sequência varia em vez de vir sempre do mesmo canto.
//
// `zoomFrom`/`zoomSpan`: quando definidos, trocam o Reveal normal por uma
// entrada presa a --zoom-progress (vêm de zoomZoneFor em ZoomTransition.jsx
// — a janela de entrada desta tela específica dentro do palco de zoom).
export function PeopleSection({ title, hint, intro, people, first = false, reveal = true, zoomFrom, zoomSpan }) {
  const { at, width } = zoomSteps(zoomFrom, zoomSpan, 2 + people.length)

  return (
    <section className={`block block--about${first ? ' block--first' : ''}`}>
      <ZoomPiece reveal={reveal} side="left" zoomAt={at(0)} zoomWidth={width}>
        <header className="block__head">
          <h2>{title}</h2>
          <span className="block__hint">{hint}</span>
        </header>
      </ZoomPiece>

      <ZoomPiece reveal={reveal} side="right" delay={120} zoomAt={at(1)} zoomWidth={width}>
        <p className="about__intro">{intro}</p>
      </ZoomPiece>

      <div className="people-grid">
        {people.map((p, i) => (
          <ZoomPiece
            key={p.name}
            reveal={reveal}
            side={i % 2 === 0 ? 'left' : 'right'}
            delay={240 + i * 140}
            zoomAt={at(2 + i)}
            zoomWidth={width}
          >
            <div className="person-card">
              {p.image && <img className="person-card__photo" src={p.image} alt={p.name} />}
              {p.rating && (
                <span className="person-card__stars" aria-hidden="true">
                  {'★'.repeat(p.rating)}
                </span>
              )}
              <p className="person-card__text">“{p.text}”</p>
              <strong className="person-card__name">{p.name}</strong>
              <span className="person-card__role">{p.role}</span>
            </div>
          </ZoomPiece>
        ))}
      </div>
    </section>
  )
}
