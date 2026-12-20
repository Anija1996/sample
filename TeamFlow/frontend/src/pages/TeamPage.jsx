
import { useMemo, useState } from "react";

import SearchBar from "../components/common/SearchBar";
import TeamTable from "../components/team/TeamTable";
import EmptyState from "../components/common/EmptyState";
import ConfirmDialog from "../components/common/ConfirmDialog";

import { getId, getName } from "../utils/helpers";

function TeamPage({
  members = [],
  projects = [],
  onRemove,
  canManage = false,
}) {
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState("All");

  const [memberToRemove, setMemberToRemove] = useState(null);
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState("");

  const membersWithProjectNames = useMemo(() => {
    return members.map((record) => {
      const projectId =
        record.projectId?._id ||
        record.projectId?.id ||
        record.projectId;

      const project = projects.find(
        (item) => String(getId(item)) === String(projectId)
      );

      return {
        ...record,
        projectId: String(projectId || ""),
        projectName:
          project?.projectName ||
          record.projectId?.projectName ||
          "Unknown project",
      };
    });
  }, [members, projects]);

  const projectOptions = useMemo(() => {
    const projectMap = new Map();

    membersWithProjectNames.forEach((record) => {
      if (
        record.projectId &&
        record.projectName !== "Unknown project"
      ) {
        projectMap.set(record.projectId, record.projectName);
      }
    });

    return Array.from(projectMap, ([id, name]) => ({
      id,
      name,
    })).sort((a, b) => a.name.localeCompare(b.name));
  }, [membersWithProjectNames]);

  const filteredMembers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return membersWithProjectNames.filter((record) => {
      const member =
        record.userId || record.user || record;

      const matchesProject =
        projectFilter === "All" ||
        record.projectId === projectFilter;

      const matchesSearch =
        !query ||
        [
          getName(member),
          member.email || "",
          member.designation || "",
          record.projectName || "",
        ].some((value) =>
          String(value).toLowerCase().includes(query)
        );

      return matchesProject && matchesSearch;
    });
  }, [membersWithProjectNames, search, projectFilter]);

  const hasActiveFilters =
    search.trim() !== "" || projectFilter !== "All";

  const clearFilters = () => {
    setSearch("");
    setProjectFilter("All");
  };

  const requestRemove = (memberId) => {
    const record = membersWithProjectNames.find(
      (item) => String(getId(item)) === String(memberId)
    );

    if (!record) return;

    const member = record.userId || record.user || record;

    setRemoveError("");
    setMemberToRemove({
      id: memberId,
      name: getName(member),
      projectName: record.projectName,
    });
  };

  const closeRemoveDialog = () => {
    if (removing) return;

    setMemberToRemove(null);
    setRemoveError("");
  };

  const confirmRemove = async () => {
    if (!memberToRemove || !onRemove || removing) return;

    setRemoving(true);
    setRemoveError("");

    try {
      await onRemove(memberToRemove.id);
      setMemberToRemove(null);
    } catch (err) {
      setRemoveError(
        err.message || "Unable to remove this team member."
      );
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="page-container team-page">
      <div className="page-heading">
        <div>
          <span className="dashboard-eyebrow">
            PEOPLE AND COLLABORATION
          </span>

          <h1>Team</h1>

          <p>
            View the people assigned to your projects.
          </p>
        </div>
      </div>

      <div className="team-summary">
        <div>
          <span>Project Memberships</span>
          <strong>{members.length}</strong>
        </div>

        <div>
          <span>Matching Results</span>
          <strong>{filteredMembers.length}</strong>
        </div>
      </div>

      <div className="team-search">
        <div className="team-filter-search">
          <label>Search Team Members</label>

          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by name, email or project..."
          />
        </div>

        <div className="team-filter-project">
          <label htmlFor="team-project-filter">
            Filter by Project
          </label>

          <select
            id="team-project-filter"
            className="form-select"
            value={projectFilter}
            onChange={(event) =>
              setProjectFilter(event.target.value)
            }
          >
            <option value="All">All Projects</option>

            {projectOptions.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={clearFilters}
          disabled={!hasActiveFilters}
        >
          Clear Filters
        </button>
      </div>

      {filteredMembers.length === 0 ? (
        <EmptyState
          title="No team members found"
          message={
            hasActiveFilters
              ? "No team members match your search or selected project. Try clearing the filters."
              : "There are no team members in this project workspace."
          }
        />
      ) : (
        <TeamTable
          members={filteredMembers}
          onRemove={canManage ? requestRemove : undefined}
          canManage={canManage}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(memberToRemove)}
        onClose={closeRemoveDialog}
        onConfirm={confirmRemove}
        title="Remove Team Member"
        message={
          memberToRemove
            ? `Are you sure you want to remove ${memberToRemove.name} from ${memberToRemove.projectName}? Unfinished tasks assigned to this member will become unassigned.`
            : ""
        }
        confirmText="Remove Member"
        isLoading={removing}
        danger
      >
        {removeError && (
          <p className="form-error" role="alert">
            {removeError}
          </p>
        )}
      </ConfirmDialog>
    </div>
  );
}

export default TeamPage;
