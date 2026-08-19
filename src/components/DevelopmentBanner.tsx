import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export default function DevelopmentBanner() {
  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-[#18110e] via-[#221510] to-[#18110e] border-b border-gold/40 text-cream py-3 px-4 shadow-xl z-50">
      {/* Decorative luxury lights */}
      <div className="absolute -top-12 right-1/4 w-48 h-48 bg-gold/10 blur-[80px] rounded-full pointer-events-none" />
      <div className="absolute -top-12 left-1/4 w-48 h-48 bg-gold/10 blur-[80px] rounded-full pointer-events-none" />
      
      <div className="container mx-auto flex flex-col md:flex-row items-center justify-center gap-2 md:gap-3 text-center text-xs md:text-sm font-medium">
        <div className="flex items-center gap-2 justify-center">
          <motion.div
            animate={{ 
              rotate: [0, 10, -10, 0],
              scale: [1, 1.15, 0.95, 1],
              opacity: [0.8, 1, 0.8]
            }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
          >
            <Sparkles className="w-4 h-4 text-gold" />
          </motion.div>
          
          <span className="font-heading font-semibold text-gold-light tracking-wide">
            الموقع قيد التطوير والتحديث حالياً
          </span>
        </div>
        
        <span className="hidden md:inline text-gold/40">|</span>
        
        <p className="text-[#f8f6f3]/90 font-body leading-relaxed">
          نعمل على تحسين وتطوير المتجر لتوفير تجربة تسوق استثنائية وآمنة. ترقبوا الإطلاق الرسمي قريباً!
        </p>
      </div>
    </div>
  );
}
