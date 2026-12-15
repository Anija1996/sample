import React from "react";
import EmptyState from "../ui/EmptyState.jsx";
import { formatDate, getInitials } from "../../utils/formatters.js";

export default function StudentTable({
  students,
  emptyTitle,
  emptyText,
}) {
  if (!students.length) {
    return <EmptyState title={emptyTitle} text={emptyText} />;
  }

  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>STUDENT</th>
            <th>EMAIL</th>
            <th>COURSE</th>
            <th>AGE</th>
            <th>ENROLLED</th>
          </tr>
        </thead>
        <tbody>
          {students.map((student, index) => (
            <tr key={student._id || student.email}>
              <td>
                <span className={`avatar table-avatar avatar-${index % 4}`}>
                  {getInitials(student.name)}
                </span>
                <strong>{student.name}</strong>
              </td>
              <td className="muted-cell">{student.email}</td>
              <td>
                <span className="course-pill">
                  {student.course?.name || "Unassigned"}
                </span>
              </td>
              <td>{student.age}</td>
              <td className="muted-cell">{formatDate(student.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
