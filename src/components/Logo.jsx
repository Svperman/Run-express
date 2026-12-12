/** Logo Run Express : rayons jaunes et volcan rouge du drapeau de La Réunion. */
export default function Logo() {
  return (
    <>
      <svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
        <rect x="1" y="1" width="38" height="38" rx="10" fill="#1b54ad" stroke="#f4f7fc" strokeWidth="2" />
        <g fill="#ffc72c">
          <path d="M20 22 L12 4 L16 4 Z" />
          <path d="M20 22 L18 3 L22 3 Z" />
          <path d="M20 22 L24 4 L28 4 Z" />
          <path d="M20 22 L4 10 L6 14 Z" />
          <path d="M20 22 L36 10 L34 14 Z" />
        </g>
        <path d="M5 35 L20 18 L35 35 Z" fill="#d62828" />
        <path d="M20 35 C19 31 22 29 20 25" fill="none" stroke="#f4f7fc" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <span>
        <span className="logo-run">RUN</span> <span className="logo-express">EXPRESS</span>
      </span>
    </>
  )
}
