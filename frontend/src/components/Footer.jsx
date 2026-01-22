import { Link } from "react-router-dom";
import { Facebook, Instagram, Youtube, Twitter } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="bg-card border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-primary rounded flex items-center justify-center">
                <span className="font-heading font-black text-white text-xl">FC</span>
              </div>
              <span className="font-heading font-bold text-2xl uppercase tracking-wider">
                Region
              </span>
            </Link>
            <p className="text-muted-foreground text-sm">
              Футбольний клуб "Регіон" - разом до перемоги!
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading font-bold uppercase tracking-wider mb-4">Меню</h4>
            <ul className="space-y-2">
              <li><Link to="/squad" className="text-muted-foreground hover:text-primary transition-colors">Склад</Link></li>
              <li><Link to="/matches" className="text-muted-foreground hover:text-primary transition-colors">Матчі</Link></li>
              <li><Link to="/news" className="text-muted-foreground hover:text-primary transition-colors">Новини</Link></li>
              <li><Link to="/gallery" className="text-muted-foreground hover:text-primary transition-colors">Галерея</Link></li>
            </ul>
          </div>

          {/* Info */}
          <div>
            <h4 className="font-heading font-bold uppercase tracking-wider mb-4">Інформація</h4>
            <ul className="space-y-2">
              <li><Link to="/league" className="text-muted-foreground hover:text-primary transition-colors">Турнірна таблиця</Link></li>
              <li><Link to="/statistics" className="text-muted-foreground hover:text-primary transition-colors">Статистика</Link></li>
              <li><Link to="/join" className="text-muted-foreground hover:text-primary transition-colors">Приєднатися</Link></li>
            </ul>
          </div>

          {/* Social */}
          <div>
            <h4 className="font-heading font-bold uppercase tracking-wider mb-4">Соціальні мережі</h4>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 bg-muted rounded flex items-center justify-center hover:bg-primary transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="w-10 h-10 bg-muted rounded flex items-center justify-center hover:bg-primary transition-colors">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="#" className="w-10 h-10 bg-muted rounded flex items-center justify-center hover:bg-primary transition-colors">
                <Youtube className="h-5 w-5" />
              </a>
              <a href="#" className="w-10 h-10 bg-muted rounded flex items-center justify-center hover:bg-primary transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border text-center text-muted-foreground text-sm">
          <p>&copy; {new Date().getFullYear()} FC Region. Усі права захищено.</p>
        </div>
      </div>
    </footer>
  );
};
