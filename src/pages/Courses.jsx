import {
  ArrowRight,
  Atom,
  BookOpenCheck,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Monitor,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

import PageHero from "../components/shared/PageHero";
import CTA from "../components/home/CTA";
import Container from "../components/ui/Container";
import SectionTitle from "../components/ui/SectionTitle";
import { siteConfig } from "../data/siteConfig";

const subjects = [
  {
    title: "Mathematics",
    icon: Calculator,
    color: "from-blue-600 to-blue-800",
    description:
      "Build strong concepts first, then practise the methods, shortcuts and answer-writing skills needed for school and board exams.",
    topics: [
      "Concept clarity and step-by-step problem solving",
      "Chapter-wise practice and doubt clearing",
      "Regular tests with performance feedback",
    ],
  },
  {
    title: "Science",
    icon: Atom,
    color: "from-emerald-500 to-emerald-700",
    description:
      "Understand Physics, Chemistry and Biology through clear explanations, diagrams and practical examples instead of rote learning.",
    topics: [
      "Concept-based Physics, Chemistry and Biology",
      "Diagrams, definitions and important questions",
      "Revision plans for school and board exams",
    ],
  },
  {
    title: "Computer",
    icon: Monitor,
    color: "from-amber-500 to-orange-600",
    description:
      "Develop logical thinking and computer application skills that support both school examinations and future learning.",
    topics: [
      "Computer fundamentals and applications",
      "Logical thinking and problem-solving practice",
      "Exam-focused theory and practical preparation",
    ],
  },
];

const programmes = [
  {
    title: "Foundation Programme",
    classes: "Classes VI–VIII",
    description:
      "The right time to remove learning gaps and build confidence. We focus on fundamentals, regular study habits and clear concepts before board pressure begins.",
    points: [
      "Strong Maths and Science foundations",
      "Homework guidance and regular practice",
      "Weekly assessment and doubt sessions",
    ],
  },
  {
    title: "Board Excellence Programme",
    classes: "Classes IX–X",
    description:
      "A structured, exam-focused programme for students preparing for board examinations, with revision, testing and answer-writing practice built in.",
    points: [
      "Board-pattern preparation and revision",
      "Regular tests and progress tracking",
      "Personal attention in small batches",
    ],
  },
];

const included = [
  {
    icon: Users,
    title: "Small Batches",
    description: `${siteConfig.batchSize} per batch, so every student gets individual attention.`,
  },
  {
    icon: BookOpenCheck,
    title: "Complete Study Material",
    description:
      "Structured notes, worksheets, assignments and revision material for every chapter.",
  },
  {
    icon: ClipboardCheck,
    title: "Regular Tests",
    description:
      "Frequent assessments help students and parents see exactly where improvement is needed.",
  },
];

export default function Courses() {
  return (
    <>
      <PageHero
        badge="Our Courses"
        title="Courses For Classes VI–X"
        subtitle={`Focused ${siteConfig.subjects.join(", ")} coaching for ${siteConfig.boards.join(", ")} students — concept-based teaching, small batches and regular testing.`}
      />

      <section className="bg-white py-14 sm:py-24">
        <Container>
          <SectionTitle
            badge="Focused Subjects"
            title="Learn The Subjects That Matter Most"
            subtitle="Three core subjects, taught deeply — with personal attention in every batch."
          />

          <div className="grid gap-8 lg:grid-cols-3">
            {subjects.map((subject) => {
              const Icon = subject.icon;

              return (
                <article
                  key={subject.title}
                  className="overflow-hidden rounded-3xl border border-slate-200 bg-white transition duration-500 hover:-translate-y-2 hover:shadow-2xl"
                >
                  <div className={`h-2 bg-gradient-to-r ${subject.color}`} />
                  <div className="p-5 sm:p-8">
                    <div
                      className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-r ${subject.color}`}
                    >
                      <Icon className="h-8 w-8 text-white" />
                    </div>

                    <h2 className="mt-8 text-3xl font-bold text-slate-900">
                      {subject.title}
                    </h2>
                    <p className="mt-4 leading-8 text-slate-600">
                      {subject.description}
                    </p>

                    <ul className="mt-6 space-y-3">
                      {subject.topics.map((topic) => (
                        <li
                          key={topic}
                          className="flex gap-3 leading-7 text-slate-700"
                        >
                          <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-emerald-600" />
                          <span>{topic}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      <section className="bg-slate-50 py-14 sm:py-24">
        <Container>
          <SectionTitle
            badge="Programmes"
            title="The Right Support At Every Stage"
            subtitle="Whether your child is building foundations or preparing for boards, the approach stays the same: understand first, then practise, then test."
          />

          <div className="grid gap-8 lg:grid-cols-2">
            {programmes.map((programme) => (
              <article
                key={programme.title}
                className="rounded-[32px] bg-white p-8 shadow-[0_15px_50px_rgba(15,23,42,.08)] lg:p-10"
              >
                <span className="rounded-full bg-amber-100 px-4 py-1.5 text-sm font-semibold text-amber-700">
                  {programme.classes}
                </span>
                <h2 className="mt-6 text-3xl font-bold text-slate-900">
                  {programme.title}
                </h2>
                <p className="mt-4 leading-8 text-slate-600">
                  {programme.description}
                </p>
                <ul className="mt-6 space-y-3">
                  {programme.points.map((point) => (
                    <li
                      key={point}
                      className="flex gap-3 leading-7 text-slate-700"
                    >
                      <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-blue-700" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="mt-16 grid gap-8 md:grid-cols-3">
            {included.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-8 text-center"
                >
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
                    <Icon className="h-7 w-7" />
                  </div>
                  <h3 className="mt-6 text-xl font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="mt-3 leading-7 text-slate-600">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-16 text-center">
            <p className="text-lg text-slate-600">
              Not sure which batch is right for your child? Start with a free
              demo class.
            </p>
            <Link
              to="/admission"
              className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-700 to-blue-900 px-8 py-4 font-semibold text-white transition hover:scale-[1.02]"
            >
              Book A Free Demo Class
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </Container>
      </section>

      <CTA />
    </>
  );
}
