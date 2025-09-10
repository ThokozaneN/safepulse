import PageHeader from "@/components/page-header";
import SOSPanel from "@/components/sos-panel";
import FeatureGrid from "@/components/feature-grid";
import VoiceSOS from "@/components/voice-sos";
import EmergencyMap from "@/components/emergency-map";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background dark:bg-background">
      <PageHeader />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-lg mx-auto space-y-12">
          <SOSPanel />
          <EmergencyMap />
          <FeatureGrid />
        </div>
      </main>
      <VoiceSOS />
    </div>
  );
}
