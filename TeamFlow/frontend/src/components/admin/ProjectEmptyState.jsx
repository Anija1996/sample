import { FolderOpen, Search } from 'lucide-react'
import './ProjectEmptyState.css'

function ProjectEmptyState({ hasFilters }) {
  const Icon = hasFilters ? Search : FolderOpen

  return (
    <div className="project-empty-state">
      <div className="project-empty-icon">
        <Icon size={34} />
      </div>
      <h3>{hasFilters ? 'No matching projects' : 'No projects available'}</h3>
      <p>
        {hasFilters
          ? 'Try changing your search or filter.'
          : 'Projects will appear here when they are created.'}
      </p>
    </div>
  )
}

export default ProjectEmptyState