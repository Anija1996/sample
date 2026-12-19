import { useMemo, useState } from 'react'
import { Plus, FolderKanban, Eye, Pencil, Users } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import SearchBar from '../../components/common/SearchBar'
import StatusBadge from '../../components/common/StatusBadge'
import ProjectFormModal from '../../components/projectManager/ProjectFormModal'
import ProjectTeamModal from '../../components/projectManager/ProjectTeamModal'
import ProjectDetails from '../../components/common/ProjectDetails'
import './ProjectManagement.css'

function ProjectManagement() {
  const [projects, setProjects] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [showForm, setShowForm] = useState(false)
  const [editingProject, setEditingProject] = useState(null)
  const [teamProject, setTeamProject] = useState(null)
  const [selectedProject, setSelectedProject] = useState(null)

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch = project.name
        .toLowerCase()
        .includes(search.toLowerCase())

      const matchesStatus =
        status === 'All' || project.status === status

      return matchesSearch && matchesStatus
    })
  }, [projects, search, status])

  const saveProject = (projectData) => {
    if (editingProject) {
      setProjects((previous) =>
        previous.map((project) =>
          project.id === editingProject.id
            ? { ...project, ...projectData }
            : project,
        ),
      )
    } else {
      setProjects((previous) => [
        ...previous,
        {
          ...projectData,
          id: crypto.randomUUID(),
          status: 'Active',
          teamMembers: [],
          taskCount: 0,
        },
      ])
    }

    setShowForm(false)
    setEditingProject(null)
  }

  const openEdit = (project) => {
    setEditingProject(project)
    setShowForm(true)
  }

  return (
    <div className="pm-project-management">
      <PageHeader
        title="Project Management"
        subtitle="Create and manage your projects and project teams"
      >
        <button
          className="btn btn-primary pm-create-project-btn"
          onClick={() => {
            setEditingProject(null)
            setShowForm(true)
          }}
        >
          <Plus size={18} />
          Create Project
        </button>
      </PageHeader>

      <div className="pm-project-toolbar">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search your projects..."
        />

        <select
          className="form-select pm-project-filter"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
        >
          <option value="All">All Projects</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {filteredProjects.length ? (
        <div className="pm-project-grid">
          {filteredProjects.map((project) => (
            <article className="pm-project-card" key={project.id}>
              <div className="pm-project-card-top">
                <div className="pm-project-icon">
                  <FolderKanban size={22} />
                </div>
                <StatusBadge status={project.status} />
              </div>

              <h3>{project.name}</h3>
              <p className="pm-project-description">
                {project.description || 'No description provided.'}
              </p>

              <div className="pm-project-meta">
                <span>
                  <Users size={16} />
                  {project.teamMembers.length} members
                </span>
                <span>
                  <FolderKanban size={16} />
                  {project.taskCount} tasks
                </span>
              </div>

              <div className="pm-project-actions">
                <button onClick={() => setSelectedProject(project)}>
                  <Eye size={16} /> View
                </button>
                <button onClick={() => openEdit(project)}>
                  <Pencil size={16} /> Edit
                </button>
                <button onClick={() => setTeamProject(project)}>
                  <Users size={16} /> Team
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="pm-project-empty">
          <FolderKanban size={38} />
          <h3>{search || status !== 'All' ? 'No matching projects' : 'No projects yet'}</h3>
          <p>
            {search || status !== 'All'
              ? 'Try changing your search or filter.'
              : 'Create your first project to get started.'}
          </p>
        </div>
      )}

      <ProjectFormModal
        show={showForm}
        project={editingProject}
        onSave={saveProject}
        onClose={() => {
          setShowForm(false)
          setEditingProject(null)
        }}
      />

      <ProjectTeamModal
        project={teamProject}
        onClose={() => setTeamProject(null)}
        onSave={(members) => {
          setProjects((previous) =>
            previous.map((project) =>
              project.id === teamProject.id
                ? { ...project, teamMembers: members }
                : project,
            ),
          )
          setTeamProject(null)
        }}
      />

      <ProjectDetails
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </div>
  )
}

export default ProjectManagement