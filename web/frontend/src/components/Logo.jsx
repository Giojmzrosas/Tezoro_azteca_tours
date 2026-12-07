import logoActual from '../assets/logo.png'
import logoResponsive from '../assets/logoresponsive.png'

export default function Logo() {
  return (
    <picture className="site-logo">
      <source media="(max-width: 900px)" srcSet={logoResponsive} />
      <img src={logoActual} alt="Tesoro Azteca Tours" width={415} height={187} />
    </picture>
  )
}
