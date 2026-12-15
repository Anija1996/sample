import React, { useState } from "react";
import AuthModal from "../components/layout/AuthModal.jsx";
import PageHeader from "../components/layout/PageHeader.jsx";
import Sidebar from "../components/layout/Sidebar.jsx";
import Toast from "../components/layout/Toast.jsx";
import Topbar from "../components/layout/Topbar.jsx";
import CoursesPage from "../features/courses/CoursesPage.jsx";
import OverviewPage from "../features/dashboard/OverviewPage.jsx";
import ReportsPage from "../features/reports/ReportsPage.jsx";
import StudentsPage from "../features/students/StudentsPage.jsx";
import useStudentDashboard from "../hooks/useStudentDashboard.js";

const pageDetails = {
  overview: ["Overview", "Here’s what’s happening with your students."],
  students: ["Students", "Keep track of your learners and their courses."],
  courses: ["Courses", "Manage the courses available to students."],
  reports: ["Reports", "Explore a paginated view of student records."],
};

export default function App() {
  const [activePage, setActivePage] = useState("overview");
  const dashboard = useStudentDashboard();
  const [title, subtitle] = pageDetails[activePage];

  function renderPage() {
    switch (activePage) {
      case "students":
        return (
          <StudentsPage
            students={dashboard.filteredStudents}
            courses={dashboard.courses}
            search={dashboard.search}
            onSearchChange={dashboard.setSearch}
            form={dashboard.studentForm}
            onFormChange={dashboard.setStudentForm}
            onSubmit={dashboard.submitStudent}
            saving={dashboard.savingStudent}
            signedIn={Boolean(dashboard.auth?.token)}
            onLogin={dashboard.openLogin}
          />
        );
      case "courses":
        return (
          <CoursesPage
            courses={dashboard.courses}
            form={dashboard.courseForm}
            onFormChange={dashboard.setCourseForm}
            onSubmit={dashboard.submitCourse}
            saving={dashboard.savingCourse}
          />
        );
      case "reports":
        return (
          <ReportsPage
            report={dashboard.report}
            filters={dashboard.reportFilters}
            onFiltersChange={dashboard.setReportFilters}
            page={dashboard.reportPage}
            onPageChange={dashboard.setReportPage}
          />
        );
      default:
        return (
          <OverviewPage
            students={dashboard.students}
            courses={dashboard.courses}
            report={dashboard.report}
            onNavigate={setActivePage}
          />
        );
    }
  }

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        studentCount={dashboard.students.length}
        hasApiError={Boolean(dashboard.pageError)}
      />

      <main className="main-area">
        <Topbar
          title={title}
          user={dashboard.auth?.user}
          onRefresh={dashboard.loadData}
          onLogin={dashboard.openLogin}
          onLogout={dashboard.logout}
        />

        <div className="page-content">
          <PageHeader title={title} subtitle={subtitle} />

          {dashboard.pageError && (
            <div className="error-banner" role="alert">
              <span className="error-symbol">!</span>
              <div>
                <strong>Couldn’t load your data</strong>
                <span>{dashboard.pageError}</span>
              </div>
              <button
                className="button button-small"
                onClick={dashboard.loadData}
              >
                Try again
              </button>
            </div>
          )}

          {dashboard.loading &&
          !dashboard.students.length &&
          !dashboard.courses.length ? (
            <div className="loading-state">
              <span className="spinner" />
              Connecting to your student API…
            </div>
          ) : (
            renderPage()
          )}
        </div>
      </main>

      {dashboard.notice && (
        <Toast
          notice={dashboard.notice}
          onDismiss={dashboard.dismissNotice}
        />
      )}

      {dashboard.authOpen && (
        <AuthModal
          mode={dashboard.authMode}
          form={dashboard.authForm}
          busy={dashboard.authBusy}
          onChange={dashboard.setAuthForm}
          onModeChange={dashboard.setAuthMode}
          onSubmit={dashboard.submitAuth}
          onClose={dashboard.closeAuth}
        />
      )}
    </div>
  );
}
