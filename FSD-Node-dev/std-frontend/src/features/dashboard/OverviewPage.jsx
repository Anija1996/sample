import React from "react";
import EmptyState from "../../components/ui/EmptyState.jsx";
import StatCard from "../../components/ui/StatCard.jsx";
import {
  formatCurrency,
  formatDate,
  getInitials,
} from "../../utils/formatters.js";

function StudentRow({ student, index }) {
  return (
    <div className="student-row">
      <div className={`avatar student-avatar avatar-${index % 4}`}>
        {getInitials(student.name)}
      </div>
      <div className="student-row-copy">
        <strong>{student.name}</strong>
        <span>{student.email}</span>
      </div>
      <span className="student-course">
        {student.course?.name || "Unassigned"}
      </span>
      <span className="student-date">{formatDate(student.createdAt)}</span>
    </div>
  );
}

function WelcomeBanner({ onNavigate }) {
  return (
    <section className="welcome-banner">
      <div className="welcome-copy">
        <span className="welcome-label">YOUR CLASSROOM AT A GLANCE</span>
        <h2>
          Small steps.
          <br />
          <em>Bright futures.</em>
        </h2>
        <p>Every student has a story. Keep yours moving forward.</p>
        <button
          className="button button-light"
          onClick={() => onNavigate("students")}
        >
          Explore students <span>→</span>
        </button>
      </div>
      <div className="welcome-art" aria-hidden="true">
        <div className="art-sun" />
        <div className="art-book book-back" />
        <div className="art-book book-front">
          <span>✦</span>
        </div>
        <div className="art-plant">
          <i />
          <i />
          <i />
          <b />
        </div>
        <span className="art-star star-one">✳</span>
        <span className="art-star star-two">✦</span>
      </div>
      <span className="banner-orbit orbit-one" />
      <span className="banner-orbit orbit-two" />
    </section>
  );
}

function RecentStudents({ students, onNavigate }) {
  return (
    <section className="panel recent-panel">
      <div className="panel-heading">
        <div>
          <span className="panel-eyebrow">LATEST ADDITIONS</span>
          <h2>Recent students</h2>
        </div>
        <button className="text-button" onClick={() => onNavigate("students")}>
          View all <span>→</span>
        </button>
      </div>
      {students.length ? (
        <div className="student-list">
          {students.map((student, index) => (
            <StudentRow
              key={student._id || student.email}
              student={student}
              index={index}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Your student list is waiting"
          text="Add students to see them here."
        />
      )}
    </section>
  );
}

function CourseCatalog({ courses, onNavigate }) {
  const symbols = ["◈", "⌘", "✳", "▱"];

  return (
    <section className="panel course-panel">
      <div className="panel-heading">
        <div>
          <span className="panel-eyebrow">LEARNING PATHS</span>
          <h2>Course catalog</h2>
        </div>
        <button
          className="icon-button panel-arrow"
          onClick={() => onNavigate("courses")}
          aria-label="View all courses"
        >
          ↗
        </button>
      </div>
      {courses.length ? (
        <div className="course-list">
          {courses.slice(0, 4).map((course, index) => (
            <div className="course-row" key={course._id || course.name}>
              <span className={`course-symbol course-color-${index % 4}`}>
                {symbols[index % symbols.length]}
              </span>
              <span className="course-row-copy">
                <strong>{course.name}</strong>
                <small>{course.duration}</small>
              </span>
              <strong className="course-fee">
                {formatCurrency(course.fees)}
              </strong>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No courses yet"
          text="Add a course to build your catalog."
        />
      )}
      <button className="course-footer" onClick={() => onNavigate("courses")}>
        Browse all courses <span>→</span>
      </button>
    </section>
  );
}

export default function OverviewPage({
  students,
  courses,
  report,
  onNavigate,
}) {
  const latestStudents = [...students]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);
  const enrollmentRate = courses.length
    ? Math.min(100, Math.round((students.length / (courses.length * 8)) * 100))
    : 0;

  return (
    <>
      <WelcomeBanner onNavigate={onNavigate} />

      <section className="stats-grid" aria-label="Student statistics">
        <StatCard
          label="Total students"
          value={students.length}
          icon="♙"
          color="lilac"
          detail="In your directory"
        />
        <StatCard
          label="Active courses"
          value={courses.length}
          icon="▤"
          color="mint"
          detail="Ready to explore"
        />
        <StatCard
          label="Report records"
          value={report?.total ?? students.length}
          icon="▥"
          color="peach"
          detail="Across all pages"
        />
        <div className="stat-card enrollment-card">
          <div className="stat-top">
            <span className="stat-icon sky">↗</span>
            <span className="stat-kicker">CLASSROOM PULSE</span>
          </div>
          <div className="pulse-content">
            <strong>{enrollmentRate}%</strong>
            <span>
              enrollment
              <br />
              capacity
            </span>
          </div>
          <div className="progress-track">
            <span style={{ width: `${enrollmentRate}%` }} />
          </div>
          <span className="stat-detail">Based on 8 seats per course</span>
        </div>
      </section>

      <section className="dashboard-grid">
        <RecentStudents students={latestStudents} onNavigate={onNavigate} />
        <CourseCatalog courses={courses} onNavigate={onNavigate} />
      </section>
      <div className="bottom-note">
        <span>✦</span> A thoughtful space for every learner <span>✦</span>
      </div>
    </>
  );
}
