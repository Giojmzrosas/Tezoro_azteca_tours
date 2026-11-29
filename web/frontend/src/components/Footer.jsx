import { FaFacebook, FaInstagram, FaTiktok } from 'react-icons/fa'

export default function Footer() {
  return (
    <footer className="site-footer">
      <div>Tesoro Azteca Tours está presente en México</div>

      <div>
        2026, TAT.COM MÉXICO, S.A. DE C.V. CALL CENTER 01800-801-7700. Todos los derechos
        reservados.
      </div>

      <div className="socials">
        <a
          href="https://www.facebook.com/share/1Fq3Fvfc7A/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Facebook"
        >
          <FaFacebook />
        </a>

        <a
          href="https://www.instagram.com/tesoroat_tat?dmpr=MWEyaTNpYnh0OXl2bw==&utm_source=ig_contact_invite"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Instagram"
        >
          <FaInstagram />
        </a>

        <a
          href="https://tiktok.com/@tesoroat.tat"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="TikTok"
        >
          <FaTiktok />
        </a>

        <span>Tesoro Azteca Tours</span>
      </div>
    </footer>
  )
}
