import { motion } from "framer-motion";
import { Phone, Mail, MapPin, Award, Gem, Shield, Star, Crown } from "lucide-react";

const stats = [
  { value: "+20", label: "سنة خبرة" },
  { value: "+5000", label: "عميل سعيد" },
  { value: "+800", label: "تصميم فريد" },
  { value: "100%", label: "ذهب أصلي" },
];

const values = [
  { icon: Crown, title: "حرفية استثنائية", desc: "كل قطعة تُصنع بيد حرفيين متمرسين، حيث تلتقي الدقة بالإبداع لتخرج تحفة فنية لا مثيل لها." },
  { icon: Gem, title: "جودة لا تُضاهى", desc: "نختار أنقى أنواع الذهب ونخضعها لأدق معايير الفحص لضمان أعلى مستويات الجودة والنقاء." },
  { icon: Shield, title: "ثقة مطلقة", desc: "أسعار شفافة مبنية على سعر الذهب العالمي، مع ضمان شامل على جميع مجوهراتنا." },
  { icon: Star, title: "تجربة فاخرة", desc: "من لحظة اختيارك حتى استلامك، نضمن لك تجربة تسوق راقية تليق بذوقك الرفيع." },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-24 pb-20 px-4 overflow-hidden">
        <div className="absolute inset-0 gold-gradient opacity-[0.07]" />
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-gold-light/10 rounded-full blur-3xl" />

        <div className="container mx-auto max-w-5xl relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-6"
          >
            <span className="inline-block text-sm font-medium tracking-widest text-primary/80 mb-4 uppercase">
              — منذ عام 2004 —
            </span>
            <h1 className="font-heading text-5xl md:text-6xl lg:text-7xl mb-6 text-foreground leading-tight">
              قصة <span className="gold-text" style={{ fontFamily: '"Amiri", serif' }}>سِوَار</span>
            </h1>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="text-center text-muted-foreground text-lg md:text-xl max-w-3xl mx-auto leading-relaxed mb-8"
          >
            بدأت رحلتنا بشغف عميق بالذهب وفن صناعته. على مدار أكثر من عقدين، 
            حوّلنا هذا الشغف إلى وجهة مثالية تقدم أرقى المجوهرات الذهبية المصنوعة بعناية فائقة، 
            لتكون رفيقة لأجمل لحظاتك.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="w-24 h-[2px] gold-gradient mx-auto"
          />
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-4 border-y border-border bg-card/50">
        <div className="container mx-auto max-w-4xl">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <p className="font-heading text-4xl md:text-5xl gold-text font-bold mb-1">{stat.value}</p>
                <p className="text-muted-foreground text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="font-heading text-3xl md:text-4xl text-foreground mb-3">
              لماذا <span className="gold-text" style={{ fontFamily: '"Amiri", serif' }}>سِوَار</span>؟
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">ما يميزنا ليس فقط جودة الذهب، بل التجربة الكاملة التي نقدمها لعملائنا</p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {values.map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group relative p-8 rounded-2xl border border-border bg-card hover:border-primary/30 transition-all duration-500"
              >
                <div className="absolute inset-0 rounded-2xl gold-gradient opacity-0 group-hover:opacity-[0.03] transition-opacity duration-500" />
                <div className="relative z-10 flex gap-5">
                  <div className="shrink-0 w-14 h-14 rounded-xl gold-gradient flex items-center justify-center shadow-lg">
                    <item.icon className="w-6 h-6 text-cream" />
                  </div>
                  <div>
                    <h3 className="font-heading text-xl mb-2 text-foreground">{item.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Quote */}
      <section className="py-20 px-4 bg-brown relative overflow-hidden">
        <div className="absolute inset-0 gold-gradient opacity-[0.08]" />
        <div className="container mx-auto max-w-3xl relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="font-heading text-6xl gold-text leading-none">"</span>
            <p className="font-heading text-2xl md:text-3xl text-cream/90 leading-relaxed -mt-4 mb-6">
              نؤمن بأن كل قطعة ذهبية تحمل قصة، ومهمتنا أن نصنع قصصاً تدوم للأبد
            </p>
            <div className="w-16 h-[1px] gold-gradient mx-auto mb-4" />
            <p className="text-cream/50 text-sm">فريق <span style={{ fontFamily: '"Amiri", serif' }}>سِوَار</span></p>
          </motion.div>
        </div>
      </section>

      {/* Contact */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-5xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="font-heading text-3xl md:text-4xl text-foreground">
              تواصل <span className="gold-text">معنا</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: Phone, title: "اتصل بنا", value: "+966 50 000 0000", dir: "ltr" as const },
              { icon: Mail, title: "البريد الإلكتروني", value: "info@sewar.sa" },
              { icon: MapPin, title: "موقعنا", value: "الرياض، المملكة العربية السعودية" },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center p-8 rounded-2xl border border-border bg-card hover:border-primary/30 transition-all duration-300"
              >
                <div className="inline-flex w-12 h-12 rounded-full gold-gradient items-center justify-center mb-4">
                  <item.icon className="w-5 h-5 text-cream" />
                </div>
                <h3 className="font-heading text-lg mb-2 text-foreground">{item.title}</h3>
                <p className="text-muted-foreground text-sm" dir={item.dir}>{item.value}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
