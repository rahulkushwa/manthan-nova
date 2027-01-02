import { useState } from "react";
import { ChevronDown, MessageCircle, Phone } from "lucide-react";
import { Link } from "react-router-dom";

import PageHero from "../components/shared/PageHero";
import CTA from "../components/home/CTA";
import Container from "../components/ui/Container";
import SectionTitle from "../components/ui/SectionTitle";
import useSiteSettings from "../hooks/useSiteSettings";

const faqs = [
  {
    question: "Which classes does Manthan Nova teach?",
    answer:
      "We teach students of Classes VI to X. Classes VI–VIII follow our Foundation Programme, which builds strong concepts and study habits, while Classes IX–X follow a board-focused programme with structured revision and testing.",
  },
  {
    question: "Which subjects are covered?",
    answer:
      "Our focused subjects are Mathematics, Science and Computer — the subjects where concept clarity makes the biggest difference to a student's marks and confidence.",
  },
  {
    question: "Which boards do you support?",
    answer:
      "We support CBSE, ICSE and WB Board students. Teaching follows your child's board syllabus, with preparation aligned to school and board examination patterns.",
  },
  {
    question: "How big are the batches?",
    answer:
      "Batches are kept small — around 20–30 students — so the teacher knows every student, can clear doubts in class and can track each child's progress individually.",
  },
  {
    question: "Can my child try a class before joining?",
    answer:
      "Yes. We offer a free demo class so your child can experience the teaching before you decide. Book one from the Admission page or simply call or WhatsApp us.",
  },
  {
    question: "How do regular tests and progress tracking work?",
    answer:
      "Students are assessed regularly through chapter tests and assessments. This shows exactly which topics are strong and which need more practice, so revision is focused instead of last-minute.",
  },
  {
    question: "Is study material provided?",
    answer:
      "Yes. Students receive structured notes, worksheets, assignments and revision material, so everything needed for practice and exam preparation is in one place.",
  },
  {
    question: "Where is Manthan Nova located?",
    answer:
      "We are at East College Para, near Bal Krishna School, Raniganj, West Bengal. You are welcome to visit the centre and meet the teacher before enrolling.",
  },
  {
    question: "How do I know the fees and batch timings?",
    answer:
      "Fees and batch timings depend on the class and subjects chosen, and batches fill up because of our small batch size. Call or WhatsApp us and we will share the current fees, timings and seat availability for your child's class.",
  },
  {
    question: "How do I take admission?",
    answer:
      "Start with a free demo class from the Admission page, or contact us directly. After the demo, we will guide you through enrolment and help your child settle into the right batch.",
  },
];

export default function FAQ() {
  const settings = useSiteSettings();
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <>
      <PageHero
        badge="Frequently Asked Questions"
        title="Questions Parents Ask Us"
        subtitle="Everything you need to know about classes, subjects, batches and admissions at Manthan Nova."
      />

      <section className="bg-slate-50 py-14 sm:py-24">
        <Container>
          <SectionTitle
            badge="FAQ"
            title="Answers, Before You Even Ask"
            subtitle="Still unsure about something? Call or WhatsApp us — we are happy to help."
          />

          <div className="mx-auto max-w-4xl space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;
              const panelId = `faq-panel-${index}`;
              const buttonId = `faq-button-${index}`;

              return (
                <div
                  key={faq.question}
                  className="overflow-hidden rounded-3xl border border-slate-200 bg-white"
                >
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? -1 : index)}
                    className="flex w-full items-center justify-between gap-6 px-7 py-6 text-left"
                  >
                    <span className="text-lg font-bold text-slate-900">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`h-6 w-6 shrink-0 text-blue-700 transition-transform duration-300 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="px-7 pb-7 leading-8 text-slate-600"
                    >
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mx-auto mt-14 max-w-4xl rounded-[32px] bg-white p-8 text-center shadow-[0_15px_50px_rgba(15,23,42,.08)] lg:p-10">
            <h2 className="text-2xl font-bold text-slate-900">
              Still Have A Question?
            </h2>
            <p className="mx-auto mt-3 max-w-xl leading-7 text-slate-600">
              Talk to us directly, or book a free demo class and see the
              teaching for yourself.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <a
                href={`tel:+91${settings.phone}`}
                className="inline-flex items-center gap-2 rounded-2xl border border-blue-200 bg-blue-50 px-7 py-3.5 font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                <Phone className="h-5 w-5" />
                +91 {settings.phone}
              </a>
              <a
                href={`https://wa.me/${settings.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl bg-green-600 px-7 py-3.5 font-semibold text-white transition hover:bg-green-700"
              >
                <MessageCircle className="h-5 w-5" />
                WhatsApp Us
              </a>
              <Link
                to="/admission"
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-700 to-blue-900 px-7 py-3.5 font-semibold text-white transition hover:scale-[1.02]"
              >
                Book Free Demo
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <CTA />
    </>
  );
}
