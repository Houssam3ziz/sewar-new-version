import { motion } from "framer-motion";
import { Phone, Mail, MapPin, Gem, Shield, Star, Crown, ArrowDown, Instagram, Facebook } from "lucide-react";
import { Helmet } from "react-helmet-async";

const TiktokIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"></path>
  </svg>
);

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
  const scrollDown = () => {
    const heroHeight = window.innerHeight * 0.9;
    window.scrollTo({ top: heroHeight, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-offwhite/30 font-body relative">
      <Helmet>
        <title>من نحن | مجوهرات سوار للذهب</title>
        <meta name="description" content="تعرف على سِوَار للذهب، واكتشف سحر وروعة الذهب من خلال رؤيتنا العصرية. نقدم لك تجربة تسوق مجوهرات فاخرة بأسعار حقيقية وتصميمات فريدة." />
      </Helmet>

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

        <div className="container mx-auto max-w-4xl relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <h2 className="font-heading text-3xl md:text-4xl text-foreground mb-4 leading-tight">
              تواصل <span className="gold-text">معنا</span>
            </h2>
            <div className="w-16 h-1 gold-gradient mx-auto rounded-full mb-6" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-white rounded-[2.5rem] border border-gold/10 shadow-xl overflow-hidden flex flex-col lg:flex-row relative"
          >
            {/* Background Decorative Accent */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-gold/5 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/2" />

            {/* Information Side (Right in RTL) */}
            <div className="lg:w-[40%] p-8 md:p-10 flex flex-col order-1 lg:order-1 bg-white relative z-10 border-l border-gold/5">
              <div className="mb-10">
                <span className="text-gold text-[10px] font-bold tracking-[0.2em] uppercase mb-2 block">تـواصل معنا</span>
                <h2 className="font-heading text-3xl text-foreground mb-3">معلومات <span className="gold-text">الأتصال</span></h2>
                <div className="w-10 h-1 bg-gold/20 rounded-full" />
              </div>

              <div className="space-y-8 flex-1">
                {/* Phone Numbers */}
                <div className="flex gap-5 group">
                  <div className="w-12 h-12 rounded-xl bg-gold/5 border border-gold/10 flex items-center justify-center shrink-0 group-hover:bg-gold transition-all duration-500 shadow-sm">
                    <Phone className="w-5 h-5 text-gold group-hover:text-cream transition-colors" />
                  </div>
                  <div>
                    <h4 className="font-heading text-base mb-0.5 group-hover:text-gold transition-colors">اتصل بنا</h4>
                    <div className="flex flex-col gap-0.5 font-numbers text-sm text-muted-foreground" dir="ltr">
                      <a href="tel:+201033283368" className="hover:text-primary transition-colors">+20 103 328 3368</a>
                    </div>
                  </div>
                </div>

                {/* Email */}
                <div className="flex gap-5 group">
                  <div className="w-12 h-12 rounded-xl bg-gold/5 border border-gold/10 flex items-center justify-center shrink-0 group-hover:bg-gold transition-all duration-500 shadow-sm">
                    <Mail className="w-5 h-5 text-gold group-hover:text-cream transition-colors" />
                  </div>
                  <div>
                    <h4 className="font-heading text-base mb-0.5 group-hover:text-gold transition-colors">البريد الإلكتروني</h4>
                    <a href="mailto:sewarstore547@gmail.com" className="text-muted-foreground hover:text-primary transition-colors text-xs break-all">
                      sewarstore547@gmail.com
                    </a>
                  </div>
                </div>

                {/* Address */}
                <div className="flex gap-5 group">
                  <div className="w-12 h-12 rounded-xl bg-gold/5 border border-gold/10 flex items-center justify-center shrink-0 group-hover:bg-gold transition-all duration-500 shadow-sm">
                    <MapPin className="w-5 h-5 text-gold group-hover:text-cream transition-colors" />
                  </div>
                  <div>
                    <h4 className="font-heading text-base mb-0.5 group-hover:text-gold transition-colors">معرضنا</h4>
                    <p className="text-muted-foreground text-xs leading-relaxed">
                      شارع عبدالرحمن على شارع المحطة<br />حلوان، القاهرة - مصر
                    </p>
                  </div>
                </div>
              </div>

              {/* Social Links Row */}
              <div className="mt-12 pt-6 border-t border-gold/2">
                <span className="text-[10px] font-bold text-primary uppercase tracking-[0.3em] mb-3 block">تابعوا بريقنا</span>
                <div className="flex items-center gap-2.5">
                  {[
                    { icon: Facebook, href: "https://www.facebook.com/share/18MFTCURdr/?mibextid=wwXIfr", title: "Facebook" },
                    { icon: Instagram, href: "https://www.instagram.com/s.ewar.eg", title: "Instagram" },
                    { icon: TiktokIcon, href: "https://www.tiktok.com/@s.ewar", title: "TikTok" },
                    { icon: ({ className }: { className?: string }) => (
                      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                      </svg>
                    ), href: "https://wa.me/201033283368", title: "WhatsApp" }
                  ].map((social, idx) => (
                    <a
                      key={idx}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-10 h-10 rounded-lg bg-gold/5 border border-gold/10 flex items-center justify-center text-gold hover:bg-gold hover:text-white transition-all duration-500 hover:-translate-y-1 shadow-sm"
                      title={social.title}
                    >
                      <social.icon className="w-4 h-4" />
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Map Side (Left in RTL) */}
            <div className="lg:w-[60%] h-[350px] lg:h-auto min-h-[400px] bg-gold/5 relative order-2 lg:order-2 overflow-hidden group">
              {/* Overlay Badge */}
              <div className="absolute top-6 right-6 z-20 bg-white/95 backdrop-blur-md px-4 py-2 rounded-xl border border-gold/10 shadow-lg flex items-center gap-2 group-hover:translate-x-1 transition-transform duration-700">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <span className="text-[10px] font-bold text-foreground font-body uppercase tracking-wider">نستقبلكم دائماً</span>
              </div>

              <iframe
                title="موقع سِوَار"
                src="https://www.google.com/maps/embed?pb=!1m17!1m12!1m3!1d305.88168872038784!2d31.334573826694943!3d29.84534220430942!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m2!1m1!2zMjnCsDUwJzQzLjEiTiAzMcKwMjAnMDUuMCJF!5e0!3m2!1sen!2seg!4v1775215237475!5m2!1sen!2seg"
                className="w-full h-full grayscale-[15%] group-hover:grayscale-0 transition-all duration-1000 scale-[1.01] group-hover:scale-100"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />

              {/* Floating Action Badge */}
              <button 
                onClick={() => window.open("https://www.google.com/maps/search/?api=1&query=29.8453,31.3346", "_blank")}
                className="absolute bottom-6 right-6 z-20 gold-gradient text-white px-6 py-3 rounded-xl font-bold text-xs hover:shadow-2xl transition-all duration-500 flex items-center gap-2 group/btn shadow-[0_10px_30px_rgba(212,175,55,0.3)]"
              >
                <MapPin className="w-4 h-4 group-hover/btn:animate-bounce" />
                <span>فتح في خرائط Google</span>
              </button>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
