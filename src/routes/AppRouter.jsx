/* eslint-disable react-refresh/only-export-components -- route table with lazy pages */
import { lazy, Suspense } from "react";

import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
} from "react-router-dom";

import MainLayout from "../layouts/MainLayout";
const DashboardLayout = lazy(() => import("../layouts/DashboardLayout"));
const AdminLayout = lazy(() => import("../layouts/AdminLayout"));
import ProtectedRoute from "./ProtectedRoute";

// ================= PUBLIC PAGES =================

import Home from "../pages/Home";
const About = lazy(() => import("../pages/About"));
const Courses = lazy(() => import("../pages/Courses"));
const Testimonials = lazy(() => import("../pages/Testimonials"));
const Notes = lazy(() => import("../pages/Notes"));
const FAQ = lazy(() => import("../pages/FAQ"));
const Admission = lazy(() => import("../pages/Admission"));
const Contact = lazy(() => import("../pages/Contact"));
const NotFound = lazy(() => import("../pages/NotFound"));

// ================= AUTH =================

const Login = lazy(() => import("../pages/auth/Login"));

// ================= STUDENT =================

const Dashboard = lazy(() => import("../pages/student/Dashboard"));
const StudentNotes = lazy(() => import("../pages/student/Notes"));
const StudentHomework = lazy(() => import("../pages/student/Homework"));
const StudentAnnouncements = lazy(() => import("../pages/student/Announcements"));
const StudentAttendance = lazy(() => import("../pages/student/Attendance"));
const Profile = lazy(() => import("../pages/student/Profile"));

const StudentFees = lazy(() => import("../pages/student/fees/Fees"));
const PaymentHistory = lazy(() => import("../pages/student/fees/PaymentHistory"));

// ================= ADMIN =================

const AdminDashboard = lazy(() => import("../pages/admin/Dashboard"));

const UploadNotes = lazy(() => import("../pages/admin/UploadNotes"));
const ManageNotes = lazy(() => import("../pages/admin/ManageNotes"));
const EditNote = lazy(() => import("../pages/admin/EditNote"));

const UploadHomework = lazy(() => import("../pages/admin/UploadHomework"));
const ManageHomework = lazy(() => import("../pages/admin/ManageHomework"));
const EditHomework = lazy(() => import("../pages/admin/EditHomework"));

const AddStudent = lazy(() => import("../pages/admin/AddStudent"));
const ManageStudents = lazy(() => import("../pages/admin/ManageStudents"));
const EditStudent = lazy(() => import("../pages/admin/EditStudent"));

const Announcements = lazy(() => import("../pages/admin/Announcements"));
const Enquiries = lazy(() => import("../pages/admin/Enquiries"));
const Teachers = lazy(() => import("../pages/admin/Teachers"));
const Attendance = lazy(() => import("../pages/admin/Attendance"));
const Settings = lazy(() => import("../pages/admin/Settings"));

// ================= FEES =================

const FeesDashboard = lazy(() => import("../pages/admin/fees/Dashboard"));
const AddFee = lazy(() => import("../pages/admin/fees/AddFee"));
const ManageFees = lazy(() => import("../pages/admin/fees/ManageFees"));
const EditFee = lazy(() => import("../pages/admin/fees/EditFee"));
const EditFeeStructure = lazy(() => import("../pages/admin/fees/EditFeeStructure"));
const FeeHistory = lazy(() => import("../pages/admin/fees/FeeHistory"));
const FeeReminders = lazy(() => import("../pages/admin/fees/Reminders"));
const RecordPayment = lazy(() => import("../pages/admin/fees/RecordPayment"));
const FeeReceipt = lazy(() => import("../pages/admin/fees/FeeReceipt"));


function PageFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
    </div>
  );
}

const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      {/* ================= PUBLIC WEBSITE ================= */}

      <Route path="/" element={<MainLayout />}>

        <Route index element={<Home />} />

        <Route path="about" element={<Suspense fallback={<PageFallback />}><About /></Suspense>} />

        <Route path="courses" element={<Suspense fallback={<PageFallback />}><Courses /></Suspense>} />

        <Route
          path="testimonials"
          element={<Suspense fallback={<PageFallback />}><Testimonials /></Suspense>}
        />

        <Route path="notes" element={<Suspense fallback={<PageFallback />}><Notes /></Suspense>} />

        <Route path="faq" element={<Suspense fallback={<PageFallback />}><FAQ /></Suspense>} />

        <Route
          path="admission"
          element={<Suspense fallback={<PageFallback />}><Admission /></Suspense>}
        />

        <Route
          path="contact"
          element={<Suspense fallback={<PageFallback />}><Contact /></Suspense>}
        />

        <Route
          path="*"
          element={<Suspense fallback={<PageFallback />}><NotFound /></Suspense>}
        />

      </Route>


      {/* ================= LOGIN ================= */}

      <Route
        path="/login"
        element={<Suspense fallback={<PageFallback />}><Login /></Suspense>}
      />


      {/* ================= STUDENT ================= */}

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Suspense fallback={<PageFallback />}><DashboardLayout /></Suspense>
          </ProtectedRoute>
        }
      >

        <Route
          index
          element={<Suspense fallback={<PageFallback />}><Dashboard /></Suspense>}
        />

        <Route
          path="notes"
          element={<Suspense fallback={<PageFallback />}><StudentNotes /></Suspense>}
        />

        <Route
          path="homework"
          element={<Suspense fallback={<PageFallback />}><StudentHomework /></Suspense>}
        />

        <Route
          path="announcements"
          element={<Suspense fallback={<PageFallback />}><StudentAnnouncements /></Suspense>}
        />

        <Route
          path="attendance"
          element={<Suspense fallback={<PageFallback />}><StudentAttendance /></Suspense>}
        />

        <Route
          path="profile"
          element={<Suspense fallback={<PageFallback />}><Profile /></Suspense>}
        />

        <Route
          path="fees"
          element={<Suspense fallback={<PageFallback />}><StudentFees /></Suspense>}
        />

        <Route
          path="payment-history"
          element={<Suspense fallback={<PageFallback />}><PaymentHistory /></Suspense>}
        />

      </Route>


      {/* ================= ADMIN ================= */}

      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <Suspense fallback={<PageFallback />}><AdminLayout /></Suspense>
          </ProtectedRoute>
        }
      >

        <Route
          index
          element={<Suspense fallback={<PageFallback />}><AdminDashboard /></Suspense>}
        />


        {/* ================= NOTES ================= */}

        <Route
          path="upload-notes"
          element={<Suspense fallback={<PageFallback />}><UploadNotes /></Suspense>}
        />

        <Route
          path="manage-notes"
          element={<Suspense fallback={<PageFallback />}><ManageNotes /></Suspense>}
        />

        <Route
          path="edit-note/:id"
          element={<Suspense fallback={<PageFallback />}><EditNote /></Suspense>}
        />


        {/* ================= HOMEWORK ================= */}

        <Route
          path="upload-homework"
          element={<Suspense fallback={<PageFallback />}><UploadHomework /></Suspense>}
        />

        <Route
          path="manage-homework"
          element={<Suspense fallback={<PageFallback />}><ManageHomework /></Suspense>}
        />

        <Route
          path="edit-homework/:id"
          element={<Suspense fallback={<PageFallback />}><EditHomework /></Suspense>}
        />


        {/* ================= STUDENTS ================= */}

        <Route
          path="add-student"
          element={<Suspense fallback={<PageFallback />}><AddStudent /></Suspense>}
        />

        <Route
          path="manage-students"
          element={<Suspense fallback={<PageFallback />}><ManageStudents /></Suspense>}
        />

        <Route
          path="edit-student/:id"
          element={<Suspense fallback={<PageFallback />}><EditStudent /></Suspense>}
        />


        {/* ================= ANNOUNCEMENTS ================= */}

        <Route
          path="announcements"
          element={<Suspense fallback={<PageFallback />}><Announcements /></Suspense>}
        />

        <Route
          path="enquiries"
          element={<Suspense fallback={<PageFallback />}><Enquiries /></Suspense>}
        />


        {/* ================= TEACHERS / ATTENDANCE / SETTINGS ================= */}

        <Route
          path="teachers"
          element={<Suspense fallback={<PageFallback />}><Teachers /></Suspense>}
        />

        <Route
          path="attendance"
          element={<Suspense fallback={<PageFallback />}><Attendance /></Suspense>}
        />

        <Route
          path="settings"
          element={<Suspense fallback={<PageFallback />}><Settings /></Suspense>}
        />


        {/* ================= FEES ================= */}

        <Route
          path="fees"
          element={<Suspense fallback={<PageFallback />}><FeesDashboard /></Suspense>}
        />

        <Route
          path="fees/add"
          element={<Suspense fallback={<PageFallback />}><AddFee /></Suspense>}
        />

        <Route
          path="fees/manage"
          element={<Suspense fallback={<PageFallback />}><ManageFees /></Suspense>}
        />

        {/* Edit Monthly Fee Structure */}
      <Route
  path="fees/edit-structure/:studentId"
  element={<Suspense fallback={<PageFallback />}><EditFeeStructure /></Suspense>}
/>

        {/* Legacy / Individual Fee Record Edit */}
        <Route
          path="fees/edit/:id"
          element={<Suspense fallback={<PageFallback />}><EditFee /></Suspense>}
        />

        <Route
          path="fees/payment/:id"
          element={<Suspense fallback={<PageFallback />}><RecordPayment /></Suspense>}
        />

        <Route
          path="fees/receipt/:id"
          element={<Suspense fallback={<PageFallback />}><FeeReceipt /></Suspense>}
        />

        <Route
          path="fees/reminders"
          element={<Suspense fallback={<PageFallback />}><FeeReminders /></Suspense>}
        />

        <Route
          path="fees/history"
          element={<Suspense fallback={<PageFallback />}><FeeHistory /></Suspense>}
        />

      </Route>

    </>
  )
);

export default router;