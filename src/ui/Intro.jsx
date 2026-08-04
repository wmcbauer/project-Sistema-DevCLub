import { useApp } from '../store'

export function Intro() {
  const phase = useApp((s) => s.phase)
  const enter = useApp((s) => s.enter)

  if (phase !== 'intro' && phase !== 'entering') return null
  const leaving = phase === 'entering'

  return (
    <div className={`intro ${leaving ? 'intro--leaving' : ''}`} onClick={enter}>
      <div className="intro__stage">
        <div className="intro__logo">
          <img src="/logo-devclub.png" alt="DevClub" />
          <div className="intro__portal" />
        </div>
        <h1 className="intro__title">Bem-vindo ao sistema DevClub</h1>
        <p className="intro__hint">clique para entrar em órbita</p>
      </div>
      <div className="intro__fade" />
    </div>
  )
}
