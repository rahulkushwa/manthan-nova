import {
  useEffect,
  useState,
} from "react";

import {
  BookOpen,
  FileText,
  Download,
  Loader2,
} from "lucide-react";

import {
  useStudentProfile,
} from "../context/StudentProfileContext";

import {
  getNotes,
} from "../services/studentNotesService";

export default function Notes() {

  const {
    profile,
  } = useStudentProfile();

  const [notes, setNotes] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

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
          "Failed to fetch notes:",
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
    notes.reduce((groups, note) => {

      const subject =
        note.subject ||
        "Other";

      if (!groups[subject]) {
        groups[subject] = [];
      }

      groups[subject].push(note);

      return groups;

    }, {});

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
     PAGE
  ===================================== */

  return (
    <div className="space-y-6 sm:space-y-10">

      {/* Header */}

      <div>

        <h1 className="text-3xl font-black text-slate-900">

          My Notes

        </h1>

        <p className="mt-2 text-slate-500">

          Study materials for Class {profile?.class}

        </p>

      </div>

      {/* Empty State */}

      {notes.length === 0 ? (

        <div className="rounded-[32px] bg-white p-12 text-center shadow-lg">

          <BookOpen
            size={48}
            className="mx-auto text-slate-300"
          />

          <h2 className="mt-5 text-xl font-bold text-slate-900">

            No Notes Available

          </h2>

          <p className="mt-2 text-slate-500">

            Notes for your class will appear here
            when your teacher uploads them.

          </p>

        </div>

      ) : (

        Object.entries(subjects).map(
          ([subject, subjectNotes]) => (

            <section
              key={subject}
              className="space-y-5"
            >

              {/* Subject Header */}

              <div className="flex items-center gap-4">

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white">

                  <BookOpen size={24} />

                </div>

                <div>

                  <h2 className="text-2xl font-black text-slate-900">

                    {subject}

                  </h2>

                  <p className="text-sm text-slate-500">

                    {subjectNotes.length} note
                    {subjectNotes.length !== 1
                      ? "s"
                      : ""}{" "}
                    available

                  </p>

                </div>

              </div>

              {/* Subject Notes */}

              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">

                {subjectNotes.map((note) => (

                  <div
                    key={note.id}
                    className="group rounded-[28px] bg-white p-6 shadow-lg transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
                  >

                    <div className="mb-5 flex items-start justify-between">

                      <div className="rounded-2xl bg-blue-100 p-4">

                        <FileText
                          size={26}
                          className="text-blue-600"
                        />

                      </div>

                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">

                        Class {note.class}

                      </span>

                    </div>

                    <h3 className="text-xl font-black text-slate-900">

                      {note.title}

                    </h3>

                    {note.chapter && (

                      <p className="mt-2 text-sm font-semibold text-blue-600">

                        {note.chapter}

                      </p>

                    )}

                    {note.description && (

                      <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-500">

                        {note.description}

                      </p>

                    )}

                    {note.fileUrl && (

                      <a
                        href={note.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
                      >

                        <Download size={18} />

                        Open Note

                      </a>

                    )}

                  </div>

                ))}

              </div>

            </section>

          )
        )

      )}

    </div>
  );
}