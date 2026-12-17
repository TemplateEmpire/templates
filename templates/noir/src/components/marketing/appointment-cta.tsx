import Link from "next/link";
import { MotionDiv } from "@/lib/motion";
import { dramaticGlowPulse } from "@/lib/animations/dramatic";
import { TextSheen } from "@/components/ui/text-sheen";
import { Button } from "@/components/ui/button";

const appointmentNotes = [
  { title: "In store", copy: "London, Milan, Paris and Tokyo, by appointment or walk in." },
  { title: "By video", copy: "Thirty minutes with a stylist, wherever you are." },
  { title: "By email", copy: "Send us your measurements and we will suggest a size." },
];

export function AppointmentCta() {
  return (
    <section className="page-section section-frame border-b">
      <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
        <MotionDiv
          {...dramaticGlowPulse}
          className="cut-panel grid gap-8 overflow-hidden p-8 lg:grid-cols-[1fr_auto] lg:items-end lg:p-10"
        >
          <div className="space-y-4">
            <p className="eyebrow">Appointments</p>
            <h2 className="section-title"><TextSheen text="Come and try it on." /></h2>
            <p className="lede max-w-2xl">
              Photographs only tell you so much. Book an hour and see the cloth, the cut and the weight for yourself.
            </p>
            <div className="grid gap-3 sm:grid-cols-3">
              {appointmentNotes.map((note) => (
                <div key={note.title} className="border-t border-border pt-3">
                  <p className="eyebrow mb-2">{note.title}</p>
                  <p className="text-sm leading-6 text-muted-foreground">
                    {note.copy}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-3 sm:min-w-64">
            <Button asChild size="lg">
              <Link href="/collection/">Shop the collection</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/contact/">Book an appointment</Link>
            </Button>
          </div>
        </MotionDiv>
      </div>
    </section>
  );
}
