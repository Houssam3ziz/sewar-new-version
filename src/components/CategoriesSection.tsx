import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export default function CategoriesSection() {
  return (
    <section id="categories" className="py-24 px-4 bg-background relative overflow-hidden text-foreground border-y border-border">
      {/* Abstract background luxury circles/blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gold/5 blur-[120px] rounded-full pointer-events-none -translate-y-1/2 translate-x-1/3" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gold/5 blur-[120px] rounded-full pointer-events-none translate-y-1/2 -translate-x-1/3" />
      
      <div className="container mx-auto max-w-4xl relative z-10 font-body">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="bg-brown border border-gold/30 rounded-3xl p-8 md:p-14 text-center shadow-2xl relative overflow-hidden text-cream"
        >
          {/* Subtle gold line pattern border */}
          <div className="absolute inset-2 border border-gold/10 rounded-2xl pointer-events-none" />
          
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-full bg-gold/10 flex items-center justify-center border border-gold/30 shadow-[0_0_15px_rgba(212,175,55,0.1)]">
              <Sparkles className="w-8 h-8 text-gold animate-pulse" />
            </div>
          </div>
          
          <h2 className="font-heading text-3xl md:text-5xl text-gold mb-6 tracking-wide leading-tight">
            عالم من الأناقة والتميز ينتظركم قريباً
          </h2>
          
          <p className="text-cream/80 text-sm md:text-lg max-w-2xl mx-auto leading-relaxed mb-8 md:mb-10">
            تسوّق تشكيلاتنا الفاخرة من الذهب والمجوهرات سيكون متاحاً بالكامل أونلاين فور اكتمال أعمال التطوير الجارية. نعمل بكل حب وشغف لبناء أفضل تجربة تليق بذوقكم الرفيع.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a 
              href="https://wa.me/201033283368"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 gold-gradient hover:opacity-95 text-white font-bold px-8 py-3.5 rounded-xl shadow-lg hover:scale-105 transition-all text-sm md:text-base"
            >
              <span>تواصل معنا للاستفسار والطلب</span>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
