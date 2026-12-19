import { useMemo, useState } from 'react'
import { FolderKanban, Eye } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import SearchBar from '../../components/common/SearchBar'
import StatusBadge from '../../components/common/StatusBadge'
import ProjectDetails from '../../components/common/ProjectDetails'
import ProjectFilters from '../../components/admin/ProjectFilters'
import ProjectStatusSummary from '../../components/admin/ProjectStatusSummary'
import ProjectEmptyState from '../../components/admin/ProjectEmptyState'
import './Projects.css'

function Projects() {
  const [projects] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [selectedProject, setSelectedProject] = useState(null)

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        project.name?.toLowerCase().includes(search.toLowerCase()) ||
        project.projectManager?.name?.toLowerCase().includes(search.toLowerCase())

      const matchesStatus =
        status === 'All' || project.status === status

      return matchesSearch && matchesStatus
    })
  }, [projects, search, status])

  return (
    <div className="admin-projects">
      <PageHeader
        title="Projects"
        subtitle="View and monitor all projects in your workspace"
      />

      <ProjectStatusSummary projects={projects} />

      <div className="projects-card">
        <div className="projects-toolbar">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search projects or project managers..."
          />

          <ProjectFilters status={status} onStatusChange={setStatus} />
        </div>

        {filteredProjects.length > 0 ? (
          <div className="table-responsive">
            <table className="table projects-table align-middle">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Project Manager</th>
                  <th>Team Members</th>
                  <th>Tasks</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredProjects.map((project) => (
                  <tr key={project._id}>
                    <td>
                      <div className="project-name-cell">
                        <div className="project-table-icon">
                          <FolderKanban size={19} />
                        </div>
                        <span>{project.name}</span>
                      </div>
                    </td>
                    <td>{project.projectManager?.name || '—'}</td>
                    <td>{project.teamMembers?.length ?? 0}</td>
                    <td>{project.taskCount ?? 0}</td>
                    <td><StatusBadge status={project.status} /></td>
                    <td>
                      <button
                        className="project-view-btn"
                        onClick={() => setSelectedProject(project)}
                        aria-label="View project details"
                      >
                        <Eye size={17} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <ProjectEmptyState
            hasFilters={Boolean(search) || status !== 'All'}
          />
        )}
      </div>

      <ProjectDetails
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  )
}

export default Projects