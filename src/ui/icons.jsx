// Glifos simples e monocromáticos — mesmo espírito dos ícones de tecnologia
// do planeta Tecnologias (PlanetIcons.jsx): não são os logos oficiais de
// cada rede, são formas genéricas reconhecíveis, leves o bastante pra caber
// num círculo de 40px sem virar borrão.
export const ICONS = {
  mail: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
      <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4 6.5 12 13 20 6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="8.3" r="1.1" fill="currentColor" />
      <path d="M8 11.2V17M12 17v-3.6c0-1.5 1-2.3 2.2-2.3s2.1.9 2.1 2.3V17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  youtube: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" stroke="currentColor" strokeWidth="1.5" />
      <path d="M10.3 9.3v5.4l4.8-2.7-4.8-2.7Z" fill="currentColor" />
    </svg>
  ),
  discord: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
      <path
        d="M7 6.5C9.5 5.3 14.5 5.3 17 6.5c1.6 3 1.9 6.7.9 9.5-1.3 1.2-3 1.7-3 1.7l-.7-1.3M7 6.5c-1.6 3-1.9 6.7-.9 9.5 1.3 1.2 3 1.7 3 1.7l.7-1.3"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <ellipse cx="9.3" cy="13" rx="1.3" ry="1.5" fill="currentColor" />
      <ellipse cx="14.7" cy="13" rx="1.3" ry="1.5" fill="currentColor" />
    </svg>
  ),
  whatsapp: (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none">
      <path
        d="M6 18.5 6.8 15.4C5.9 13.9 5.6 12.1 6.1 10.4 6.9 7.5 9.7 5.5 12.7 5.8c3.4.3 6 3.2 5.8 6.6-.2 3.4-3.1 6-6.5 5.8-1.1-.1-2.2-.4-3.1-1L6 18.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M9.8 9.8c.2-.4.5-.4.7-.4h.5c.2 0 .4 0 .5.4.2.4.6 1.3.6 1.4 0 .1.1.3 0 .4-.1.2-.1.2-.3.4-.1.2-.3.3-.4.4-.1.1-.3.3-.1.6.2.3.8 1.2 1.6 1.9 1.1 1 2 1.2 2.3 1.4.3.1.5.1.6-.1.2-.2.7-.8.9-1 .2-.2.3-.2.5-.1l1.4.7c.2.1.3.2.4.3.1.1.1.6-.1 1.1-.2.5-1.2 1.1-1.6 1.1-.5 0-.9.1-3-.8-2.6-1.1-4.2-3.7-4.3-3.9-.1-.2-.9-1.3-.9-2.4 0-1.1.6-1.7.8-1.9Z"
        fill="currentColor"
      />
    </svg>
  ),
}
