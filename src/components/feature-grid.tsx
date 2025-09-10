import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Timer, MapPin, Siren, Wifi, HeartPulse, LifeBuoy } from "lucide-react";
import Link from "next/link";

const features = [
  {
    icon: Users,
    title: "Emergency Contacts",
    description: "Manage your trusted contacts.",
    href: "/emergency-contacts",
  },
  {
    icon: Timer,
    title: "Scheduled Check-in",
    description: "Set timers for your safety.",
    href: "/scheduled-checkin",
  },
  {
    icon: MapPin,
    title: "Live Location",
    description: "Share your location in real-time.",
    href: "/live-location",
  },
   {
    icon: HeartPulse,
    title: "Medical Profile",
    description: "Store vital health information.",
    href: "/medical-profile",
  },
  {
    icon: Siren,
    title: "Siren",
    description: "Attract attention in emergencies.",
    href: "/siren",
  },
   {
    icon: Wifi,
    title: "Community Mode",
    description: "Alert nearby users for help.",
    href: "/community",
  },
   {
    icon: LifeBuoy,
    title: "Resource Hub",
    description: "Find helplines and resources.",
    href: "/resources",
  },
];

export default function FeatureGrid() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6 text-center text-foreground/90">
        Your Safety Toolkit
      </h2>
      <div className="grid grid-cols-2 gap-4">
        {features.map((feature, index) => (
          <Link href={feature.href} key={index} className="rounded-lg focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
            <Card
              className="bg-card/80 dark:bg-card/50 hover:bg-accent/50 dark:hover:bg-accent/20 transition-colors duration-200 h-full shadow-sm"
            >
              <CardHeader className="flex flex-col items-center justify-center text-center p-4">
                <div className="p-3 bg-primary/10 rounded-full mb-3">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-base font-bold">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-center text-sm text-muted-foreground p-4 pt-0">
                <p>{feature.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
