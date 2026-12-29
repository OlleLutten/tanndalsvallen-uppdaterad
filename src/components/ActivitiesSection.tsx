import { motion } from "framer-motion";
import { Mountain, Snowflake, Bike, MapPin } from "lucide-react";
import activityHiking from "@/assets/activity-hiking.jpg";
import activitySkiing from "@/assets/activity-skiing.jpg";
import activityFishing from "@/assets/activity-fishing.jpg";

const distances = [
  { label: "Skidlift", value: "0 km" },
  { label: "Skidspår", value: "0 km" },
  { label: "Motionsspår", value: "0 km" },
  { label: "Skoterled", value: "0 km" },
  { label: "Skiduthyrning", value: "1,5 km" },
  { label: "Restaurang", value: "2–3 km" },
  { label: "Kiosk/sportaffär", value: "1,8–3,8 km" },
  { label: "Elljusspår", value: "2 km" },
];

const activities = [
  {
    image: activitySkiing,
    title: "Utförsåkning",
    description:
      "Vår egen slalombacke, Tänndalsliften, ligger mitt i anläggningen med 2 nedfarter (längsta 725 m, fallhöjd 114 m). Hela Tänndalens Alpina Skidområde omfattar 18 liftar och 55 nedfarter. Perfekt för nybörjare, avancerade och snowboardåkare.",
  },
  {
    image: activityHiking,
    title: "Längdskidåkning & vandring",
    description:
      "Nordic Ski Center erbjuder 300 km perfekt preparerade spår för klassisk stil och skating – spåren ansluter direkt vid anläggningen! Sommartid finns vandringsleder mot bl.a. Helags, Sylarna och Grövelsjön. Glöm inte våffelstugorna Andersborg och Malmbäckstugan!",
  },
  {
    image: activityFishing,
    title: "Fiske & skoter",
    description:
      "Öring och röding i fjällbäckar och sjöar. På vintern erbjuder Europas bästa snöskoterledssystem 45 mil leder i en av Sveriges vackraste miljöer. Skoterled och parkering finns direkt vid stugbyn. Kortare turer med skoter och kälke kan förbeställas.",
  },
];

const ActivitiesSection = () => {
  return (
    <section id="aktiviteter" className="py-20 bg-background">
      <div className="container mx-auto px-6">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="font-heading text-3xl md:text-4xl font-bold text-foreground text-center mb-4"
        >
          Massor att göra – om du vill
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-muted-foreground text-center max-w-lg mx-auto mb-14 font-body"
        >
          Aktivitetsnära boende med skidbacke, skidspår och skoterleder direkt vid stugbyn.
        </motion.p>

        {/* Distance chips */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="flex flex-wrap justify-center gap-3 mb-14"
        >
          {distances.map((d) => (
            <span
              key={d.label}
              className="inline-flex items-center gap-1.5 text-xs bg-secondary text-muted-foreground rounded-full px-3 py-1.5 font-body"
            >
              <MapPin className="h-3 w-3" />
              {d.label}: <strong className="text-foreground">{d.value}</strong>
            </span>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {activities.map((activity, i) => (
            <motion.div
              key={activity.title}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group rounded-2xl overflow-hidden bg-card shadow-md"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={activity.image}
                  alt={activity.title}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                />
              </div>
              <div className="p-5">
                <h3 className="font-heading text-lg font-semibold text-card-foreground mb-2">{activity.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed font-body">{activity.description}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-10 bg-card rounded-2xl p-6 shadow-sm max-w-2xl mx-auto"
        >
          <h3 className="font-heading text-base font-semibold text-card-foreground mb-3">Vi kan dessutom ordna</h3>
          <ul className="space-y-1.5 text-sm text-muted-foreground font-body">
            <li>• Barnpassning några timmar</li>
            <li>• Skotertur för barn kan bokas</li>
            <li>• Tvättmöjligheter</li>
            <li>• Ring Gunilla: 070-544 40 45</li>
          </ul>
        </motion.div>
      </div>
    </section>
  );
};

export default ActivitiesSection;
