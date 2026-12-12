import { bgStyle } from '../img.jsx'
import { SLIDES } from '../data.js'

export default function PageHero({ title, subtitle, image = SLIDES[0] }) {
  return (
    <section className="page-hero bg-photo" style={bgStyle(image, 1200)}>
      <div className="page-hero-inner">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
    </section>
  )
}
