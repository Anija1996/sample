import './PageHeader.css'

function PageHeader({ title, subtitle, children }) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>

      <div className="page-header-actions">
        {children}
      </div>
    </div>
  )
}

export default PageHeader