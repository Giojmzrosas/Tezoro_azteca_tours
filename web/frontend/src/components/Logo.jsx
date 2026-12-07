import logoActual from '../assets/logo.png'
import logoResponsive from '../assets/logoresponsive.png'
import logoBlanco from '../assets/logoblanco.png'
import logoResponsiveBlanco from '../assets/logoresponsiveblanco.png'
import useTemaActual from '../hooks/useTemaActual'

export default function Logo() {
  const oscuro = useTemaActual() === 'dark'

  return (
    <picture className="site-logo">
      <source
        media="(max-width: 900px)"
        srcSet={oscuro ? logoResponsiveBlanco : logoResponsive}
      />
      <img
        src={oscuro ? logoBlanco : logoActual}
        alt="Tesoro Azteca Tours"
        width={415}
        height={187}
      />
    </picture>
  )
}
