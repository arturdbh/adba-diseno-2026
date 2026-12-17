import { AdbaAssistant } from "@/components/AdbaAssistant";
import { ExperienceAssembler } from "@/components/ExperienceAssembler";
import { ExperienceShell } from "@/components/ExperienceShell";
import { LeadFooter } from "@/components/LeadFooter";
import { NavigationBar } from "@/components/NavigationBar";

export default function HomePage() {
  return (
    <ExperienceShell>
      <NavigationBar />
      <ExperienceAssembler />
      <LeadFooter />
      <AdbaAssistant />
    </ExperienceShell>
  );
}
