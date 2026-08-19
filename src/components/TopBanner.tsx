import React from "react";
import { Info } from "lucide-react";

const TopBanner = () => {
  return (
    <div className="w-full bg-[#fdfaf3] border-b border-gold/20 py-2 px-4 relative z-[60] overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 opacity-20 bg-[linear-gradient(45deg,transparent_25%,rgba(212,175,55,0.2)_50%,transparent_75%)] bg-[length:250%_250%] animate-[gradient_8s_linear_infinite]" />
      
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-3 relative z-10">
        <div className="flex items-center justify-center p-1 rounded-full bg-gold/10 text-gold border border-gold/10 shadow-inner">
          <Info className="w-3.5 h-3.5 md:w-4 md:h-4" />
        </div>
        
        <div className="flex flex-col md:flex-row items-center gap-0.5 md:gap-2">
          <span className="text-xs md:text-sm font-bold text-brown flex items-center gap-1.5">
            <span className="relative">
              الموقع حالياً تحت التجربة
              <span className="absolute -top-1 -right-2 w-1.5 h-1.5 bg-gold rounded-full animate-ping opacity-75" />
            </span>
          </span>
          <span className="hidden md:block text-gold/30">•</span>
          <p className="text-[10px] md:text-xs font-medium text-brown/70 text-center leading-tight">
             نحن نعمل على توفير أفضل تجربة تسوق لك، وسيتم الإطلاق الرسمي قريباً.
          </p>
        </div>
      </div>
      
      <style>{`
        @keyframes gradient {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>
    </div>
  );
};

export default TopBanner;
