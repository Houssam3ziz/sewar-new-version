import { motion, AnimatePresence } from "framer-motion";
import { Phone, Mail, MapPin, Gem, Shield, Star, Crown, ArrowDown, ArrowUp } from "lucide-react";
import { useState, useEffect } from "react";

const values = [
  { icon: Crown, title: "حرفية استثنائية", desc: "كل قطعة تُصنع بيد حرفيين متمرسين، حيث تلتقي الدقة بالإبداع لتخرج تحفة فنية لا مثيل لها." },
  { icon: Gem, title: "جودة لا تُضاهى", desc: "نختار أنقى أنواع الذهب ونخضعها لأدق معايير الفحص لضمان أعلى مستويات الجودة والنقاء." },
  { icon: Shield, title: "ثقة مطلقة", desc: "أسعار شفافة مبنية على سعر الذهب العالمي، مع ضمان شامل على جميع مجوهراتنا." },
  { icon: Star, title: "تجربة فاخرة", desc: "من لحظة اختيارك حتى استلامك، نضمن لك تجربة تسوق راقية تليق بذوقك الرفيع." },
];

const ValuesSection = () => (
  <section className="py-32 px-4 relative overflow-hidden">
    <div className="container mx-auto max-w-6xl relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center mb-20"
      >
        <span className="text-gold text-sm font-bold tracking-widest uppercase mb-4 block">لماذا نحن؟</span>
        <h2 className="font-heading text-4xl md:text-5xl text-foreground mb-4">
          رؤية <span className="gold-text italic">عصرية</span> فريدة
        </h2>
        <div className="w-16 h-1 bg-gold/20 mx-auto rounded-full" />
      </motion.div>

      <div className="grid md:grid-cols-2 gap-8">
        {values.map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: i % 2 === 0 ? 30 : -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.8 }}
            className="group p-10 rounded-[3rem] border border-gold/10 bg-white hover:border-gold/40 transition-all duration-700 shadow-[0_10px_40px_rgba(0,0,0,0.02)] hover:shadow-[0_30px_60px_rgba(184,142,54,0.08)] relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-40 h-40 gold-gradient opacity-0 group-hover:opacity-[0.03] rounded-full -mr-20 -mt-20 scale-0 group-hover:scale-150 transition-all duration-1000" />
            
            <div className="relative z-10 flex flex-col sm:flex-row gap-8 items-center sm:items-start text-center sm:text-right">
              <div className="shrink-0 w-20 h-20 rounded-3xl gold-gradient flex items-center justify-center shadow-2xl rotate-3 group-hover:rotate-0 transition-transform duration-700">
                <item.icon className="w-10 h-10 text-cream" />
              </div>
              <div>
                <h3 className="font-heading text-2xl mb-4 text-foreground group-hover:text-gold transition-colors duration-500">{item.title}</h3>
                <p className="text-muted-foreground text-base leading-relaxed font-body">
                  {item.desc}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default function AboutPage() {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const scrollDown = () => {
    const heroHeight = window.innerHeight * 0.9;
    window.scrollTo({ top: heroHeight, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-offwhite/30 font-body relative">
      {/* Floating Scroll to Top - Right Side */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 z-[100] w-14 h-14 rounded-2xl gold-gradient text-cream flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-transform group"
          >
            <div className="absolute inset-0 rounded-2xl bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
            <ArrowUp className="w-6 h-6 group-hover:-translate-y-1 transition-transform" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Cinematic Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center pt-24 pb-20 px-4 overflow-hidden">
        {/* Background Decorative Layer */}
        <div className="absolute inset-0 gold-gradient opacity-[0.03] pointer-events-none" />
        <div className="absolute top-1/4 -right-1/4 w-[500px] h-[500px] bg-gold/10 rounded-full blur-[150px] pointer-events-none animate-pulse" />
        <div className="absolute bottom-1/4 -left-1/4 w-[400px] h-[400px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="container mx-auto max-w-5xl relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="mb-8"
          >
            <span className="inline-block text-xs font-bold tracking-[0.3em] text-primary/60 mb-6 uppercase border-b border-primary/20 pb-2 px-4">
              — انطلاقة بـريـق ونـقـاء —
            </span>
            <h1 className="font-heading text-6xl md:text-7xl lg:text-8xl mb-8 text-foreground leading-[1.1]">
              سِـحـر <span className="gold-text italic" style={{ fontFamily: '"Amiri", serif' }}>سِوَار</span>
            </h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 1 }}
            className="text-muted-foreground text-xl md:text-2xl max-w-3xl mx-auto leading-relaxed mb-12 font-body font-light"
          >
            بشغف متجدد ورؤية عصرية، انطلقت <span className="text-foreground font-semibold">سِوَار</span> في عام 2026 لتعيد صياغة مفهوم الأناقة الذهبية. نحن نؤمن بأن الذهب ليس مجرد معدن، بل هو لغة رقي نصيغها بكل حب لتناسب تطلعاتكم.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ delay: 0.6, duration: 1.2 }}
            className="w-40 h-[1.5px] gold-gradient mx-auto mb-20"
          />

          {/* Scroll Down Arrow - Refined */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1, duration: 0.8 }}
            className="flex flex-col items-center gap-4 group cursor-pointer"
            onClick={scrollDown}
          >
            <span className="text-[10px] font-bold tracking-[0.4em] text-primary/60 uppercase group-hover:text-gold transition-colors duration-500">
              اكتشـف المزيـد
            </span>
            <div className="relative w-8 h-12 rounded-full border border-gold/30 flex justify-center p-2 group-hover:border-gold/60 transition-colors duration-500">
              <motion.div
                animate={{ 
                  y: [0, 16, 0],
                  opacity: [1, 0.4, 1]
                }}
                transition={{ 
                  duration: 2, 
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                className="w-1 h-3 bg-gold rounded-full"
              />
            </div>
          </motion.div>
        </div>
      </section>


      <ValuesSection />

      {/* Quote Section */}
      <section className="py-28 px-4 bg-brown relative overflow-hidden group">
        <div className="absolute inset-0 gold-gradient opacity-[0.05] pointer-events-none group-hover:opacity-[0.08] transition-opacity duration-1000" />
        <div className="absolute top-0 inset-x-0 h-px gold-gradient opacity-20" />
        <div className="absolute bottom-0 inset-x-0 h-px gold-gradient opacity-20" />
        
        <div className="container mx-auto max-w-4xl relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
          >
            <span className="font-heading text-8xl gold-text leading-none block mb-4 opacity-50 select-none">"</span>
            <p className="font-heading text-3xl md:text-4xl text-cream leading-[1.4] -mt-10 mb-8 max-w-3xl mx-auto italic">
              الذهب صامت، لكنه يتحدث بلغة الجمال التي تفهمها كل القلوب
            </p>
            <div className="w-20 h-0.5 gold-gradient mx-auto mb-6" />
            <p className="text-gold/60 text-sm tracking-widest uppercase font-bold">فلسفة سِـوار الخاصة</p>
          </motion.div>
        </div>
      </section>

      {/* Contact & Map Section */}
      <section className="py-24 px-4 bg-background relative overflow-hidden">
        {/* Subtle decorative elements */}
        <div className="absolute top-1/4 -right-20 w-96 h-96 bg-gold/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 -left-20 w-80 h-80 bg-primary/5 rounded-full blur-[90px] pointer-events-none" />

        <div className="container mx-auto max-w-6xl relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-heading text-4xl md:text-5xl text-foreground mb-4 leading-tight">
              تواصل <span className="gold-text">معنا</span>
            </h2>
            <div className="w-20 h-1 gold-gradient mx-auto rounded-full mb-6" />
            <p className="text-muted-foreground font-body max-w-2xl mx-auto text-lg">
              نحن هنا لخدمتكم ومساعدتكم في اختيار أفضل القطع التي تناسب أذواقكم الرفيعة
            </p>
          </motion.div>

          {/* Info Cards */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {[
              { 
                icon: Phone, 
                title: "اتصل بنا", 
                value: "+20 100 000 0000", 
                label: "تواصل هاتفي مباشر",
                dir: "ltr" as const 
              },
              { 
                icon: Mail, 
                title: "البريد الإلكتروني", 
                value: "info@sewar.eg",
                label: "استفسارات عامة"
              },
              { 
                icon: MapPin, 
                title: "معرضنا", 
                value: "القاهرة، مصر",
                label: "تفضلوا بزيارتنا"
              },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group p-10 rounded-[2.5rem] border border-gold/10 bg-white/50 backdrop-blur-sm hover:border-gold/30 hover:shadow-[0_20px_50px_rgba(184,142,54,0.08)] transition-all duration-500 text-center relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-700" />
                
                <div className="relative z-10">
                  <div className="inline-flex w-20 h-20 rounded-2xl gold-gradient items-center justify-center mb-6 shadow-lg rotate-3 group-hover:rotate-0 transition-transform duration-500">
                    <item.icon className="w-8 h-8 text-cream" />
                  </div>
                  <span className="block text-primary/60 text-xs font-bold tracking-widest uppercase mb-2">{item.label}</span>
                  <h3 className="font-heading text-2xl mb-3 text-foreground">{item.title}</h3>
                  <p className="text-muted-foreground text-sm font-medium hover:text-primary transition-colors cursor-pointer" dir={item.dir}>
                    {item.value}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Map Location Section */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            {/* Map Frame Accent */}
            <div className="absolute -inset-4 border border-gold/10 rounded-[3rem] pointer-events-none" />
            
            <div className="rounded-[2.5rem] overflow-hidden border border-gold/20 shadow-[0_30px_70px_rgba(0,0,0,0.1)] relative h-[550px] w-full group bg-card">
              {/* Overlay Badge */}
              <div className="absolute top-8 left-8 z-20 bg-white/90 backdrop-blur-md px-6 py-3 rounded-2xl border border-gold/20 shadow-xl flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                <span className="text-sm font-bold text-foreground font-body">جاهزون لاستقبالكم</span>
              </div>

              {/* Map Protective Overlay */}
              <div className="absolute inset-0 bg-gold/5 pointer-events-none z-10 group-hover:bg-transparent transition-colors duration-700" />
              
              <iframe
                title="موقع سِوَار"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d110502.60385586036!2d31.18842384375!3d30.0594838!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14583fa60b21beeb%3A0x79dfb29652962b3b!2sCairo%2C%20Cairo%20Governorate!5e0!3m2!1sen!2seg!4v1"
                className="w-full h-full grayscale-[25%] group-hover:grayscale-0 transition-all duration-1000 scale-[1.02] group-hover:scale-100"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />

              {/* Bottom Info Bar */}
              <div className="absolute bottom-0 inset-x-0 bg-white/80 backdrop-blur-md border-t border-gold/10 p-6 z-20 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gold/10 flex items-center justify-center">
                    <MapPin className="text-gold w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs text-primary/60 font-bold uppercase tracking-wider">العنوان</p>
                    <p className="text-sm font-medium text-foreground">القاهرة، مصر — الفرع الرئيسي</p>
                  </div>
                </div>
                <button 
                  onClick={() => window.open("https://goo.gl/maps/cairo", "_blank")}
                  className="bg-brown text-cream px-8 py-3 rounded-xl font-bold text-sm hover:bg-gold transition-all duration-300 shadow-lg"
                >
                  فتح في خرائط Google
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
