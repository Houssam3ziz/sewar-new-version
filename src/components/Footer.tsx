import { Link } from "react-router-dom";
import logo from "@/assets/logo.png";

export default function Footer() {
  return (
    <footer className="bg-brown text-cream/80 py-12 px-4">
      <div className="container mx-auto grid md:grid-cols-3 gap-8">
        <div>
          <img src={logo} alt="سِوار" className="h-16 w-auto mb-3" loading="lazy" />
          <p className="text-sm leading-relaxed">
            وجهتك المثالية لأرقى المجوهرات الذهبية. نقدم تشكيلة فاخرة من الخواتم والقلائد والأساور والأقراط.
          </p>
        </div>
        <div>
          <h4 className="font-heading text-lg text-cream mb-3">روابط سريعة</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="hover:text-gold transition-colors">الرئيسية</Link></li>
            <li><Link to="/products" className="hover:text-gold transition-colors">المنتجات</Link></li>
            <li><Link to="/about" className="hover:text-gold transition-colors">من نحن</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-heading text-lg text-cream mb-3">تواصل معنا</h4>
          <p className="text-sm" dir="ltr">+966 50 000 0000</p>
          <p className="text-sm mt-1">info@sewar.sa</p>
          <p className="text-sm mt-1">الرياض، المملكة العربية السعودية</p>
        </div>
      </div>
      <div className="container mx-auto mt-8 pt-6 border-t border-cream/10 text-center text-sm">
        © {new Date().getFullYear()} سِوار — جميع الحقوق محفوظة
      </div>
    </footer>
  );
}
