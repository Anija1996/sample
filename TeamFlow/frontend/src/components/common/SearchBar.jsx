import { Search, X } from 'lucide-react'
import './SearchBar.css'

function SearchBar({ value, onChange, placeholder = 'Search...' }) {
  return (
    <div className="common-search">
      <Search size={18} />
      <input
        type="text"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button onClick={() => onChange('')} aria-label="Clear search">
          <X size={16} />
        </button>
      )}
    </div>
  )
}

export default SearchBar