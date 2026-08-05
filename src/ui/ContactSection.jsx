import { ZoomPiece, zoomSteps } from './ZoomPiece'
import { ICONS } from './icons'
import { CONTACT } from '../data/content'

// Terceira e última tela do palco de zoom: o card "ainda tem dúvidas" +
// rodapé completo (marca, navegação, newsletter, redes) — mesmo formato das
// duas telas anteriores (título grande, paleta cinza-azulada, peças entrando
// pelas laterais), fechando a página. Links reais do site (e-mail, WhatsApp,
// redes sociais) vêm de CONTACT em data/content.js.
export function ContactSection({ zoomFrom, zoomSpan }) {
  const { at, width } = zoomSteps(zoomFrom, zoomSpan, 4)

  return (
    <section className="block block--about">
      <ZoomPiece side="left" zoomAt={at(0)} zoomWidth={width}>
        <div className="contact-card">
          <div className="contact-card__text">
            <h2>
              Ainda tem dúvidas?
              <br />
              Vamos conversar.
            </h2>
            <p>Se você tem alguma dúvida, sugestão ou até mesmo uma reclamação, entre em contato.</p>
            <a className="btn-solid" href={CONTACT.whatsapp} target="_blank" rel="noreferrer">
              Iniciar conversa
            </a>
          </div>
          <a className="btn-outline contact-card__mail" href={`mailto:${CONTACT.email}`}>
            {ICONS.mail}
            Mandar mensagem
          </a>
        </div>
      </ZoomPiece>

      <div className="site-footer">
        <ZoomPiece side="right" zoomAt={at(1)} zoomWidth={width}>
          <div className="site-footer__brand">
            <img src="/assets/logo-devclub.png" alt="" />
            <div>
              <strong>Dev Club</strong>
              <span>Profissional de elite de programação</span>
            </div>
          </div>
        </ZoomPiece>

        <ZoomPiece side="left" zoomAt={at(2)} zoomWidth={width}>
          <div className="site-footer__col">
            <h3>Navegação</h3>
            <ul>
              {CONTACT.nav.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </ZoomPiece>

        <ZoomPiece side="right" zoomAt={at(3)} zoomWidth={width}>
          <div className="site-footer__col">
            <h3>Acompanhe</h3>
            <label className="site-footer__label" htmlFor="newsletter-email">
              Newsletter
            </label>
            <form className="site-footer__newsletter" onSubmit={(e) => e.preventDefault()}>
              <input id="newsletter-email" type="email" placeholder="Seu email" />
              <button type="submit">Enviar</button>
            </form>
            <p className="site-footer__fine">Ao se cadastrar você concorda com nossa Política de Privacidade.</p>
            <span className="site-footer__label">Me siga nas redes sociais</span>
            <div className="site-footer__socials">
              {CONTACT.socials.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  className={`site-footer__social${s.name === 'whatsapp' ? ' site-footer__social--accent' : ''}`}
                  aria-label={s.name}
                >
                  {ICONS[s.name]}
                </a>
              ))}
            </div>
          </div>
        </ZoomPiece>
      </div>
    </section>
  )
}
