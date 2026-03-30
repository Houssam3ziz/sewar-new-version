import { Link } from "react-router-dom";
import { Phone, Mail, MapPin } from "lucide-react";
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
              وجهتك المثالية لأرقى المجوهرات الذهبية. نقدم تشكيلة فاخرة من الخواتم والقلائد والأساور والأقراط التي تعكس أصالة الماضي وإشراقة الحاضر.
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
                <Link to="/products" className="text-cream/80 hover:text-gold hover:-translate-x-2 transition-all duration-300 inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold/50"></span> المنتجات
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-cream/80 hover:text-gold hover:-translate-x-2 transition-all duration-300 inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-gold/50"></span> من نحن
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-heading text-2xl text-gold mb-4 relative inline-block after:content-[''] after:absolute after:-bottom-2 after:right-0 after:w-2/3 after:h-[2px] after:bg-gold/60">تواصل معنا</h4>
            <ul className="space-y-3 text-sm font-body">
              <li className="flex items-center gap-4 text-cream/80 group">
                <div className="w-10 h-10 rounded-full bg-cream/5 flex items-center justify-center group-hover:bg-gold/20 group-hover:shadow-[0_0_15px_rgba(212,175,55,0.3)] transition-all duration-300 shrink-0">
                  <Phone size={18} className="text-gold" />
                </div>
                <span dir="ltr" className="group-hover:text-cream transition-colors">+966 50 000 0000</span>
              </li>
              <li className="flex items-center gap-4 text-cream/80 group">
                <div className="w-10 h-10 rounded-full bg-cream/5 flex items-center justify-center group-hover:bg-gold/20 group-hover:shadow-[0_0_15px_rgba(212,175,55,0.3)] transition-all duration-300 shrink-0">
                  <Mail size={18} className="text-gold" />
                </div>
                <span className="group-hover:text-cream transition-colors">info@sewar.sa</span>
              </li>
              <li className="flex items-start gap-4 text-cream/80 group">
                <div className="w-10 h-10 rounded-full bg-cream/5 flex items-center justify-center shrink-0 group-hover:bg-gold/20 group-hover:shadow-[0_0_15px_rgba(212,175,55,0.3)] transition-all duration-300 mt-0.5">
                  <MapPin size={18} className="text-gold" />
                </div>
                <span className="leading-relaxed group-hover:text-cream transition-colors mt-2">الرياض، المملكة العربية السعودية</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="mt-10 pt-6 border-t border-cream/10 flex flex-col md:flex-row items-center justify-between text-sm text-cream/50 font-body gap-4 md:gap-0">
          <p>© {new Date().getFullYear()} سِوَار — جميع الحقوق محفوظة.</p>
          <div className="flex gap-6">
            <Link to="#" className="hover:text-gold transition-colors">سياسة الخصوصية</Link>
            <Link to="#" className="hover:text-gold transition-colors">الشروط والأحكام</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
