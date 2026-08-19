import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Instagram, Facebook } from "lucide-react";
import logo from "@/assets/logo.png";

export default function Footer() {
  return (
    <footer className="bg-brown text-cream pt-10 pb-6 border-t-[3px] border-gold relative overflow-hidden">
      {/* Optional decorative background glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-gold/5 blur-3xl rounded-full pointer-events-none -translate-y-1/2 translate-x-1/2"></div>
      
      <div className="container mx-auto px-4 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
          
          {/* Logo and Description */}
          <div className="flex flex-col items-start">
            <Link to="/" className="inline-block mb-4">
              <img src={logo} alt="سِوَار" className="h-20 w-auto hover:opacity-90 transition-opacity drop-shadow-sm" loading="lazy" />
            </Link>
            <p className="text-cream/70 text-sm leading-relaxed max-w-sm font-body">
              وجهتك المثالية لأرقى المجوهرات الذهبية. نقدم تشكيلة فاخرة من الخواتم والقلائد والأساور والأقراط التي تجمع بين رقي التصميم وإشراقة الحاضر.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:pr-8">
            <h4 className="font-heading text-2xl text-gold mb-4 relative inline-block after:content-[''] after:absolute after:-bottom-2 after:right-0 after:w-2/3 after:h-[2px] after:bg-gold/60">روابط سريعة</h4>
            <ul className="space-y-4 text-sm font-body">
              <li>
                <Link to="/" className="text-cream/80 hover:text-gold hover:-translate-x-2 transition-all duration-300 inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold/50"></span> الرئيسية
                </Link>
              </li>
              <li>
                <button 
                  onClick={() => document.getElementById("categories")?.scrollIntoView({ behavior: "smooth" })}
                  className="text-cream/80 hover:text-gold hover:-translate-x-2 transition-all duration-300 inline-flex items-center gap-2 text-right"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-gold/50"></span> أقسام المعرض
                </button>
              </li>
              <li>
                <button 
                  onClick={() => document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" })}
                  className="text-cream/80 hover:text-gold hover:-translate-x-2 transition-all duration-300 inline-flex items-center gap-2 text-right"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-gold/50"></span> اتصل بنا
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-heading text-2xl text-gold mb-6 relative inline-block after:content-[''] after:absolute after:-bottom-2 after:right-0 after:w-2/3 after:h-[2px] after:bg-gold/60">تواصل معنا</h4>
            <ul className="space-y-4 text-sm font-body">
              <li className="flex items-start gap-4 text-cream/80 group">
                <div className="w-10 h-10 rounded-full bg-cream/5 flex items-center justify-center shrink-0 group-hover:bg-gold/20 transition-all duration-300">
                  <MapPin size={18} className="text-gold" />
                </div>
                <span className="leading-relaxed group-hover:text-cream transition-colors">
                  شارع عبدالرحمن على شارع المحطة، حلوان<br />القاهرة، مصر
                </span>
              </li>
              <li className="flex items-center gap-4 text-cream/80 group">
                <a href="tel:+201033283368" className="flex items-center gap-4 hover:text-gold transition-all">
                  <div className="w-10 h-10 rounded-full bg-cream/5 flex items-center justify-center shrink-0 group-hover:bg-gold/20 transition-all duration-300">
                    <Phone size={18} className="text-gold" />
                  </div>
                  <span dir="ltr">+20 103 328 3368</span>
                </a>
              </li>
              <li className="flex items-center gap-4 text-cream/80 group">
                <a href="mailto:sewarstore547@gmail.com" className="flex items-center gap-4 hover:text-gold transition-all">
                  <div className="w-10 h-10 rounded-full bg-cream/5 flex items-center justify-center shrink-0 group-hover:bg-gold/20 transition-all duration-300">
                    <Mail size={18} className="text-gold" />
                  </div>
                  <span className="transition-colors">sewarstore547@gmail.com</span>
                </a>
              </li>
            </ul>
          </div>

        </div>

        {/* Social Links & Bottom Bar */}
        <div className="mt-16 pt-4 border-t border-cream/10 flex flex-col md:flex-row items-center justify-between gap-8 md:pr-24">
          <div className="flex items-center gap-6">
            <a 
              href="https://www.instagram.com/s.ewar.eg" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-12 h-12 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-white transition-all duration-500 hover:-translate-y-1 shadow-lg"
              title="Instagram"
            >
              <Instagram size={22} />
            </a>
            <a 
              href="https://www.facebook.com/share/18MFTCURdr/?mibextid=wwXIfr" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-12 h-12 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-white transition-all duration-500 hover:-translate-y-1 shadow-lg"
              title="Facebook"
            >
              <Facebook size={22} />
            </a>
            <a 
              href="https://www.tiktok.com/@s.ewar" 
              target="_blank" 
              rel="noopener noreferrer"
              className="w-12 h-12 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-white transition-all duration-500 hover:-translate-y-1 shadow-lg"
              title="TikTok"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"></path>
              </svg>
            </a>
            <a 
              href="https://wa.me/201033283368"
              target="_blank"
              rel="noopener noreferrer"
              className="w-12 h-12 rounded-full border border-gold/30 flex items-center justify-center text-gold hover:bg-gold hover:text-white transition-all duration-500 hover:-translate-y-1 shadow-lg"
              title="WhatsApp"
            >
              <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
            </a>
          </div>

          <div className="flex flex-col items-center md:items-start gap-1">
            <p className="text-sm text-cream/50 font-body">
              © {new Date().getFullYear()} سِوَار — جميع الحقوق محفوظة.
            </p>
            <p className="text-[11px] text-cream/30 font-body">
              Designed & Developed by <a href="https://www.nouraarafa.app/" target="_blank" rel="noopener noreferrer" className="text-gold/60 hover:text-gold transition-colors">Noura</a> & <a href="https://www.kiro0oz.app/" target="_blank" rel="noopener noreferrer" className="text-gold/60 hover:text-gold transition-colors">Kiro0oz</a>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
