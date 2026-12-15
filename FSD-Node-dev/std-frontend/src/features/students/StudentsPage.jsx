import React from "react";
import EmptyState from "../../components/ui/EmptyState.jsx";
import StudentTable from "../../components/students/StudentTable.jsx";

export default function StudentsPage({
  students,
  courses,
  search,
  onSearchChange,
  form,
  onFormChange,
  onSubmit,
  saving,
  signedIn,
  onLogin,
}) {
  function updateField(event) {
    onFormChange((currentForm) => ({
      ...currentForm,
      [event.target.name]: event.target.value,
    }));
  }

  return (
    <>
      <div className="page-toolbar">
        <label className="search-field">
          <span>⌕</span>
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search students or courses…"
            aria-label="Search students"
          />
          <kbd>⌘ K</kbd>
        </label>
        <span className="result-count">
          {students.length} {students.length === 1 ? "student" : "students"}
        </span>
      </div>

      <section className="panel directory-panel">
        <div className="panel-heading">
          <div>
            <span className="panel-eyebrow">STUDENT DIRECTORY</span>
            <h2>All students</h2>
          </div>
          <span className="soft-tag">{students.length} records</span>
        </div>
        <StudentTable
          students={students}
          emptyTitle={search ? "No students found" : "No students yet"}
          emptyText={
            search
              ? "Try a different search term."
              : "Your student records will show up here."
          }
        />
      </section>

      <section className="panel form-panel">
        <div className="panel-heading">
          <div>
            <span className="panel-eyebrow">GROW YOUR COMMUNITY</span>
            <h2>Add a student</h2>
          </div>
          {!signedIn && (
            <button
              className="button button-outline button-small"
              onClick={onLogin}
            >
              Log in to add
            </button>
          )}
        </div>
        <form className="inline-form" onSubmit={onSubmit}>
          <label>
            Full name
            <input
              name="name"
              required
              minLength={3}
              value={form.name}
              onChange={updateField}
              placeholder="e.g. Jamie Parker"
            />
          </label>
          <label>
            Email address
            <input
              name="email"
              required
              type="email"
              value={form.email}
              onChange={updateField}
              placeholder="jamie@example.com"
            />
          </label>
          <label>
            Age
            <input
              name="age"
              required
              type="number"
              min="1"
              max="120"
              value={form.age}
              onChange={updateField}
              placeholder="21"
            />
          </label>
          <label>
            Course
            <select
              name="course"
              required
              value={form.course}
              onChange={updateField}
            >
              <option value="">Select a course</option>
              {courses.map((course) => (
                <option key={course._id} value={course._id}>
                  {course.name}
                </option>
              ))}
            </select>
          </label>
          <button
            className="button button-primary"
            type="submit"
            disabled={saving || !signedIn || !courses.length}
          >
            {saving ? "Adding…" : "Add student"} <span>→</span>
          </button>
        </form>
        {!signedIn && (
          <p className="form-hint">
            Student creation requires an admin account. Sign in to continue.
          </p>
        )}
        {signedIn && !courses.length && (
          <p className="form-hint">Add a course before enrolling a student.</p>
        )}
      </section>
    </>
  );
}
