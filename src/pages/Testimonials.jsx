import {
  ClipboardCheck,
  HeartHandshake,
  TrendingUp,
  Users,
} from "lucide-react";

import PageHero from "../components/shared/PageHero";
import TestimonialsSection from "../components/home/Testimonials";
import CTA from "../components/home/CTA";
import Container from "../components/ui/Container";
import SectionTitle from "../components/ui/SectionTitle";

const reasons = [
  {
    icon: Users,
    title: "Personal Attention",
    description:
      "Small batches mean the teacher knows every student's strengths, weak topics and pace of learning.",
  },
  {
    icon: ClipboardCheck,
    title: "Regular Testing",
    description:
      "Frequent tests and feedback keep parents informed and help students improve chapter by chapter.",
  },
  {
    icon: TrendingUp,
    title: "Visible Confidence",
    description:
      "Concept-based teaching replaces fear of Maths and Science with understanding — and marks follow.",
  },
  {
    icon: HeartHandshake,
    title: "Discipline With Care",
    description:
      "A structured, supportive environment where students are guided, encouraged and held accountable.",
  },
];

export default function Testimonials() {
  return (
    <>
      <PageHero
        badge="Testimonials"
        title="What Parents Say About Manthan Nova"
        subtitle="Our greatest achievement is the confidence and success of our students — and the trust of their parents."
      />

      <TestimonialsSection />

      <section className="bg-white py-14 sm:py-24">
        <Container>
          <SectionTitle
            badge="Why Parents Choose Us"
            title="The Difference Parents Notice"
            subtitle="The same things come up again and again when parents talk about Manthan Nova."
          />

          <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
            {reasons.map((reason) => {
              const Icon = reason.icon;

              return (
                <article
                  key={reason.title}
                  className="rounded-3xl border border-slate-200 bg-slate-50 p-5 sm:p-8 transition duration-500 hover:-translate-y-2 hover:bg-white hover:shadow-2xl"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                    <Icon className="h-7 w-7" />
                  </div>
                  <h2 className="mt-6 text-2xl font-bold text-slate-900">
                    {reason.title}
                  </h2>
                  <p className="mt-3 leading-7 text-slate-600">
                    {reason.description}
                  </p>
                </article>
              );
            })}
          </div>

          <p className="mx-auto mt-14 max-w-3xl text-center text-lg leading-8 text-slate-600">
            The best way to judge a coaching centre is to experience a class.
            Book a free demo and let your child decide.
          </p>
        </Container>
      </section>

      <CTA />
    </>
  );
}
