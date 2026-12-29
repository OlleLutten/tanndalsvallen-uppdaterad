import { useText } from "@/hooks/useSite";
import { motion } from "framer-motion";
import { Bed, PawPrint, Snowflake, Utensils, Baby, Ship } from "lucide-react";



const AccommodationInfo = () => {
 const t=useText("Boende");

const features = [
  { icon: Bed, text: t.edit("Stugor och lägenheter från 4 bäddar") },
  { icon: PawPrint, text: t.edit("Husdjur välkomna") },
  { icon: Snowflake, text: t.edit("Direkt anslutning till skidspår, skidbacke och skoterleder") },
  { icon: Utensils, text: t.edit("Modernt inredda stugor, vissa med bastu, öppen spis och tvättmaskin") },
  { icon: Baby, text: t.edit("Barnsängar, barnstolar och kombivagnar i mån av tillgång") },
  { icon: Ship, text: t.edit("Båt, kanot och flytvästar i mån av tillgång") },
];

  return (
    <section className="py-16 bg-secondary">
      <div className="container mx-auto px-6 max-w-4xl">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="font-heading text-3xl md:text-4xl font-bold text-foreground text-center mb-4"
        >{t.edit("Boende med vacker fjällutsikt")}</motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-muted-foreground text-center max-w-2xl mx-auto mb-12 font-body"
        >{t.edit("På Tänndalsvallen erbjuder vi ett samlat naturskönt boende med närhet till både längdskidspår, skidbacke, fiske och skoterleder. Våra lägenheter har dusch, WC, torkmöjligheter, radio, TV samt altan med utemöbler under tak.")}</motion.p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="flex items-start gap-3 bg-card rounded-xl p-5 shadow-sm"
            >
              <feature.icon className="h-5 w-5 text-accent shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground font-body">{feature.text}</p>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-10 text-center"
        >
          <p className="text-sm text-muted-foreground font-body">
            <strong>{t.edit("Tränings- & gruppresor:")}</strong>{t.edit(" Vår anläggning erbjuder er som förening eller klubb bra möjligheter till boende och träning under alla årstider. Kommer ni med buss kan den stå på vår parkering.")}</p>
        </motion.div>
      </div>
    </section>
  );
};

export default AccommodationInfo;
