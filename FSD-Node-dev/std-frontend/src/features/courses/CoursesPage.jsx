import React from "react";
import EmptyState from "../../components/ui/EmptyState.jsx";
import { formatCurrency } from "../../utils/formatters.js";

const courseSymbols = ["◈", "⌘", "✳", "▱"];

function CourseCard({ course, index }) {
  return (
    <article className="course-card">
      <div className={`course-card-art art-color-${index % 4}`}>
        <span>{courseSymbols[index % courseSymbols.length]}</span>
        <i>✦</i>
        <b>✳</b>
      </div>
      <div className="course-card-body">
        <div className="course-card-meta">
          <span>COURSE {String(index + 1).padStart(2, "0")}</span>
          <span>{course.duration}</span>
        </div>
        <h2>{course.name}</h2>
        <div className="course-card-bottom">
          <span>Course fee</span>
          <strong>{formatCurrency(course.fees)}</strong>
        </div>
      </div>
    </article>
  );
}

export default function CoursesPage({
  courses,
  form,
  onFormChange,
  onSubmit,
  saving,
}) {
  function updateField(event) {
    onFormChange((currentForm) => ({
      ...currentForm,
      [event.target.name]: event.target.value,
    }));
  }

  return (
    <>
      <section className="course-cards">
        {courses.map((course, index) => (
          <CourseCard
            key={course._id || course.name}
            course={course}
            index={index}
          />
        ))}
        {!courses.length && (
          <div className="panel empty-course">
            <EmptyState
              title="Your catalog is ready"
              text="Create your first course below."
            />
          </div>
        )}
      </section>

      <section className="panel form-panel">
        <div className="panel-heading">
          <div>
            <span className="panel-eyebrow">BUILD YOUR CATALOG</span>
            <h2>Add a course</h2>
          </div>
        </div>
        <form className="inline-form course-form" onSubmit={onSubmit}>
          <label>
            Course name
            <input
              name="name"
              required
              minLength={3}
              value={form.name}
              onChange={updateField}
              placeholder="e.g. Web Development"
            />
          </label>
          <label>
            Duration
            <input
              name="duration"
              required
              value={form.duration}
              onChange={updateField}
              placeholder="e.g. 12 weeks"
            />
          </label>
          <label>
            Fee (INR)
            <input
              name="fees"
              required
              type="number"
              min="0"
              value={form.fees}
              onChange={updateField}
              placeholder="25000"
            />
          </label>
          <button
            className="button button-primary"
            type="submit"
            disabled={saving}
          >
            {saving ? "Adding…" : "Add course"} <span>→</span>
          </button>
        </form>
      </section>
    </>
  );
}
