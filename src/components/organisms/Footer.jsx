import { Link } from "react-router-dom";
import '../../Styles/Footer.css';
import logo from "../../assets/imgCategoria/FerreteriaMestros.jpg"


function Footer() {
  return (
    <footer className="bg-black text-white text-center py-4 px-3 mt-4">
      <img src={logo} alt="Ferretería Los Maestros" className="footer-fm__logo img-fluid d-block mx-auto mb-3 rounded" />
      <nav aria-label="Enlaces del sitio" className="d-flex justify-content-center gap-3 mb-2">
        <Link to="/nosotros" className="text-white">Nosotros</Link>
        <Link to="/blog" className="text-white">Blog</Link>
        <Link to="/contacto" className="text-white">Contacto</Link>
      </nav>
      <p className="small mb-1">© 2026 Ferretería Los Maestros</p>
    </footer>
  );
}

export default Footer;