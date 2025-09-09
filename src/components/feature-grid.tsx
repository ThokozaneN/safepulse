import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Timer, MapPin, ShieldAlert } from "lucide-react";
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
    href: "#",
  },
  {
    icon: MapPin,
    title: "Live Location",
    description: "Share your location in real-time.",
    href: "/live-location",
  },
  {
    icon: ShieldAlert,
    title: "Community Alerts",
    description: "Get help from nearby users.",
    href: "#",
  },
];

export default function FeatureGrid() {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-4 text-center text-foreground/80">
        Your Safety Toolkit
      </h2>
      <div className="grid grid-cols-2 gap-4">
        {features.map((feature, index) => (
          <Link href={feature.href} key={index}>
            <Card
              className="bg-card/80 dark:bg-card/50 hover:bg-card transition-colors duration-300 h-full"
            >
              <CardHeader className="flex flex-col items-center justify-center text-center p-4">
                <feature.icon className="w-8 h-8 mb-2 text-primary" />
                <CardTitle className="text-base font-semibold">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-center text-xs text-muted-foreground p-4 pt-0">
                <p>{feature.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
