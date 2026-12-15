import React from "react";
import EmptyState from "../../components/ui/EmptyState.jsx";
import StudentTable from "../../components/students/StudentTable.jsx";

export default function ReportsPage({
  report,
  filters,
  onFiltersChange,
  page,
  onPageChange,
}) {
  const totalPages = report
    ? Math.max(1, Math.ceil(report.total / report.limit))
    : 1;
  const firstRecord = report ? (page - 1) * report.limit + 1 : 0;
  const lastRecord = report ? Math.min(page * report.limit, report.total) : 0;

  function updateFilter(event) {
    onFiltersChange({
      ...filters,
      [event.target.name]: event.target.value,
    });
  }

  return (
    <section className="panel directory-panel report-panel">
      <div className="panel-heading report-heading">
        <div>
          <span className="panel-eyebrow">STUDENT INSIGHTS</span>
          <h2>Student report</h2>
        </div>
        <div className="report-filters">
          <select
            name="ageGroup"
            aria-label="Filter by age group"
            value={filters.ageGroup}
            onChange={updateFilter}
          >
            <option value="">All ages</option>
            <option value="18to30">18–30 years</option>
          </select>
          <select
            name="sort"
            aria-label="Sort students by"
            value={filters.sort}
            onChange={updateFilter}
          >
            <option value="name">Name</option>
            <option value="age">Age</option>
            <option value="createdAt">Date added</option>
          </select>
          <button
            className="icon-button sort-direction"
            onClick={() =>
              onFiltersChange({
                ...filters,
                order: filters.order === "asc" ? "desc" : "asc",
              })
            }
            title={`Sort ${filters.order === "asc" ? "descending" : "ascending"}`}
            aria-label="Toggle sort order"
          >
            {filters.order === "asc" ? "↑" : "↓"}
          </button>
        </div>
      </div>

      {report?.data?.length ? (
        <>
          <StudentTable
            students={report.data}
            emptyTitle="No report records found"
            emptyText="Try changing your filters or add students first."
          />
          <div className="pagination">
            <span>
              Showing{" "}
              <strong>
                {firstRecord}–{lastRecord}
              </strong>{" "}
              of <strong>{report.total}</strong> students
            </span>
            <div>
              <button
                className="button button-outline button-small"
                onClick={() => onPageChange(Math.max(1, page - 1))}
                disabled={page <= 1}
              >
                ← Previous
              </button>
              <span className="page-indicator">
                {page} / {totalPages}
              </span>
              <button
                className="button button-outline button-small"
                onClick={() => onPageChange(Math.min(totalPages, page + 1))}
                disabled={page >= totalPages}
              >
                Next →
              </button>
            </div>
          </div>
        </>
      ) : (
        <EmptyState
          title="No report records found"
          text="Try changing your filters or add students first."
        />
      )}
    </section>
  );
}
