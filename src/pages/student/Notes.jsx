import {
  useEffect,
  useState,
} from "react";

import {
  BookOpen,
  FileText,
  Download,
  Loader2,
  ChevronDown,
  ChevronRight,
  Calculator,
  FlaskConical,
  Monitor,
  BookText,
  FolderOpen,
} from "lucide-react";

import {
  useStudentProfile,
} from "../../context/StudentProfileContext";

import {
  getNotes,
} from "../../services/studentNotesService";

/* =====================================
   GET CHAPTER NUMBER
===================================== */

function getChapterNumber(chapter) {
  const match = String(
    chapter || ""
  ).match(/\d+/);

  return match
    ? Number(match[0])
    : Number.MAX_SAFE_INTEGER;
}

/* =====================================
   SUBJECT ICON
===================================== */

function getSubjectIcon(subject) {
  const name = String(
    subject || ""
  ).toLowerCase();

  if (
    name.includes("math")
  ) {
    return Calculator;
  }

  if (
    name.includes("science")
  ) {
    return FlaskConical;
  }

  if (
    name.includes("computer")
  ) {
    return Monitor;
  }

  if (
    name.includes("english")
  ) {
    return BookText;
  }

  return BookOpen;
}

/* =====================================
   SUBJECT COLOR
===================================== */

function getSubjectColor(subject) {
  const name = String(
    subject || ""
  ).toLowerCase();

  if (
    name.includes("math")
  ) {
    return "from-blue-500 to-indigo-600";
  }

  if (
    name.includes("science")
  ) {
    return "from-emerald-500 to-green-600";
  }

  if (
    name.includes("computer")
  ) {
    return "from-violet-500 to-purple-600";
  }

  if (
    name.includes("english")
  ) {
    return "from-orange-500 to-amber-500";
  }

  return "from-slate-500 to-slate-700";
}

export default function Notes() {

  const {
    profile,
  } = useStudentProfile();

  const [
    notes,
    setNotes,
  ] = useState([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  /*
  =====================================
  SELECTED SUBJECT

  Only one subject opens at a time
  =====================================
  */

  const [
    selectedSubject,
    setSelectedSubject,
  ] = useState(null);

  /*
  =====================================
  OPEN CHAPTER

  Stores the currently opened chapter
  =====================================
  */

  const [
    openChapter,
    setOpenChapter,
  ] = useState(null);

  /* =====================================
     FETCH NOTES
  ===================================== */

  useEffect(() => {

    async function fetchNotes() {

      if (!profile?.class) {
        setLoading(false);
        return;
      }

      try {

        setLoading(true);

        const data =
          await getNotes(
            String(profile.class)
          );

        console.log(
          "Student Notes:",
          data
        );

        setNotes(data);

      } catch (error) {

        console.error(
          "Notes Error:",
          error
        );

      } finally {

        setLoading(false);

      }

    }

    fetchNotes();

  }, [profile?.class]);

  /* =====================================
     GROUP NOTES BY SUBJECT
  ===================================== */

  const subjects =
    notes.reduce(
      (groups, note) => {

        const subject =
          note.subject?.trim() ||
          "Other";

        if (!groups[subject]) {
          groups[subject] = [];
        }

        groups[subject].push(
          note
        );

        return groups;

      },
      {}
    );

  /* =====================================
     LOADING
  ===================================== */

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">

        <Loader2
          size={40}
          className="animate-spin text-blue-600"
        />

      </div>
    );
  }

  /* =====================================
     EMPTY STATE
  ===================================== */

  if (notes.length === 0) {
    return (
      <div className="space-y-8">

        <div>

          <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">

            Study Notes

          </h1>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">

            Class {profile?.class}
            {" • "}
            {profile?.board}

          </p>

        </div>

        <div className="rounded-[32px] bg-white p-10 text-center shadow-lg sm:p-14">

          <BookOpen
            size={52}
            className="mx-auto text-slate-300"
          />

          <h2 className="mt-5 text-xl font-bold text-slate-900">

            No Notes Available

          </h2>

          <p className="mt-2 text-sm text-slate-500 sm:text-base">

            Your teacher hasn't uploaded any
            notes for your class yet.

          </p>

        </div>

      </div>
    );
  }

  /* =====================================
     MAIN PAGE
  ===================================== */

  return (
    <div className="space-y-8">

      {/* ================= HEADER ================= */}

      <div>

        <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">

          Study Notes

        </h1>

        <p className="mt-1 text-sm text-slate-500 sm:mt-2 sm:text-base">

          Select a subject to explore
          your study materials.

        </p>

      </div>

      {/* ================= SUBJECT CARDS ================= */}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">

        {Object.entries(subjects).map(
          ([subject, subjectNotes]) => {

            const Icon =
              getSubjectIcon(subject);

            const color =
              getSubjectColor(subject);

            const isActive =
              selectedSubject === subject;

            return (

              <button
                key={subject}
                onClick={() => {

                  if (isActive) {

                    setSelectedSubject(null);

                    setOpenChapter(null);

                  } else {

                    setSelectedSubject(
                      subject
                    );

                    setOpenChapter(null);

                  }

                }}
                className={`group relative overflow-hidden rounded-2xl bg-white p-5 text-left shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:rounded-[28px] sm:p-6 ${
                  isActive
                    ? "ring-2 ring-blue-500"
                    : ""
                }`}
              >

                {/* ICON */}

                <div
                  className={`mb-5 inline-flex rounded-2xl bg-gradient-to-r p-3 text-white ${color}`}
                >

                  <Icon size={24} />

                </div>

                {/* SUBJECT */}

                <h2 className="truncate text-base font-black text-slate-900 sm:text-xl">

                  {subject}

                </h2>

                {/* COUNT */}

                <p className="mt-1 text-xs text-slate-500 sm:text-sm">

                  {subjectNotes.length}{" "}

                  {subjectNotes.length === 1
                    ? "note"
                    : "notes"}

                </p>

                {/* ARROW */}

                <div className="absolute right-4 top-5 text-slate-400 transition group-hover:translate-x-1">

                  {isActive ? (

                    <ChevronDown size={20} />

                  ) : (

                    <ChevronRight size={20} />

                  )}

                </div>

              </button>

            );

          }
        )}

      </div>

      {/* ================= SELECTED SUBJECT ================= */}

      {selectedSubject && (

        <section
          className="overflow-hidden rounded-[32px] bg-white shadow-lg"
        >

          {/* SUBJECT HEADER */}

          <div className="border-b border-slate-100 p-6 sm:p-8">

            <div className="flex items-center gap-4">

              <div
                className={`rounded-2xl bg-gradient-to-r p-4 text-white ${getSubjectColor(
                  selectedSubject
                )}`}
              >

                {(() => {

                  const Icon =
                    getSubjectIcon(
                      selectedSubject
                    );

                  return (
                    <Icon size={26} />
                  );

                })()}

              </div>

              <div>

                <h2 className="text-xl font-black text-slate-900 sm:text-2xl">

                  {selectedSubject}

                </h2>

                <p className="mt-1 text-sm text-slate-500">

                  {
                    subjects[
                      selectedSubject
                    ].length
                  }{" "}

                  study materials available

                </p>

              </div>

            </div>

          </div>

          {/* ================= CHAPTERS ================= */}

          <div className="divide-y divide-slate-100">

            {Object.entries(

              subjects[
                selectedSubject
              ].reduce(
                (
                  groups,
                  note
                ) => {

                  const chapter =
                    note.chapter?.trim() ||
                    "Other";

                  if (
                    !groups[chapter]
                  ) {
                    groups[chapter] = [];
                  }

                  groups[chapter].push(
                    note
                  );

                  return groups;

                },
                {}
              )

            )
              .sort(
                ([chapterA], [chapterB]) =>
                  getChapterNumber(
                    chapterA
                  ) -
                  getChapterNumber(
                    chapterB
                  )
              )
              .map(
                (
                  [
                    chapter,
                    chapterNotes,
                  ]
                ) => {

                  const chapterId =
                    `${selectedSubject}-${chapter}`;

                  const isOpen =
                    openChapter ===
                    chapterId;

                  return (

                    <div
                      key={chapter}
                    >

                      {/* CHAPTER BUTTON */}

                      <button
                        onClick={() =>
                          setOpenChapter(
                            isOpen
                              ? null
                              : chapterId
                          )
                        }
                        className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-slate-50 sm:p-6"
                      >

                        <div className="flex min-w-0 items-center gap-4">

                          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">

                            <FolderOpen
                              size={20}
                            />

                          </div>

                          <div className="min-w-0">

                            <h3 className="truncate font-bold text-slate-900 sm:text-lg">

                              {chapter
                                .toLowerCase()
                                .startsWith(
                                  "ch"
                                )
                                ? chapter
                                : `Chapter - ${chapter}`}

                            </h3>

                            <p className="mt-1 text-xs text-slate-500 sm:text-sm">

                              {
                                chapterNotes.length
                              }{" "}

                              {chapterNotes.length === 1
                                ? "note"
                                : "notes"}

                            </p>

                          </div>

                        </div>

                        <div className="shrink-0 text-slate-400">

                          {isOpen ? (

                            <ChevronDown
                              size={22}
                            />

                          ) : (

                            <ChevronRight
                              size={22}
                            />

                          )}

                        </div>

                      </button>

                      {/* ================= NOTES DROPDOWN ================= */}

                      {isOpen && (

                        <div className="bg-slate-50 px-5 pb-6 sm:px-6 sm:pb-8">

                          <div className="grid gap-4 pt-2 md:grid-cols-2 xl:grid-cols-3">

                            {chapterNotes.map(
                              (note) => (

                                <div
                                  key={note.id}
                                  className="rounded-2xl bg-white p-5 shadow-md transition hover:-translate-y-1 hover:shadow-lg"
                                >

                                  {/* ICON */}

                                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600">

                                    <FileText
                                      size={22}
                                      className="text-white"
                                    />

                                  </div>

                                  {/* TITLE */}

                                  <h3 className="line-clamp-2 text-base font-black text-slate-900 sm:text-lg">

                                    {note.title}

                                  </h3>

                                  {/* DESCRIPTION */}

                                  {note.description && (

                                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">

                                      {
                                        note.description
                                      }

                                    </p>

                                  )}

                                  {/* DOWNLOAD */}

                                  {note.pdfUrl && (

                                    <a
                                      href={
                                        note.pdfUrl
                                      }
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                                    >

                                      <Download
                                        size={17}
                                      />

                                      Open Note

                                    </a>

                                  )}

                                </div>

                              )
                            )}

                          </div>

                        </div>

                      )}

                    </div>

                  );

                }
              )}

          </div>

        </section>

      )}

    </div>
  );
}