function SearchBar({
  value,
  onChange,
  placeholder = "Search...",
}) {
  return (
    <div className="teamflow-search">
      <span className="teamflow-search-icon" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
      </span>

      <input
        className="search-input"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label="Search"
      />

      <style>{`
        .teamflow-search {
          position: relative;
          width: 100%;
          min-width: 180px;
        }

        .teamflow-search-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #92918d;
          display: flex;
          pointer-events: none;
        }

        .teamflow-search .search-input {
          width: 100%;
          min-height: 44px;
          padding: 10px 14px 10px 42px;
          border: 1px solid #e8e4dc;
          border-radius: 12px;
          background: #fff;
          color: #292824;
          font: inherit;
          outline: none;
          transition: border-color .2s, box-shadow .2s;
        }

        .teamflow-search .search-input:focus {
          border-color: #d98543;
          box-shadow: 0 0 0 3px rgba(217,133,67,.12);
        }
      `}</style>
    </div>
  );
}

export default SearchBar;