
function Field({
  label,
  name,
  type = "text",
  value = "",
  onChange,
  placeholder = "",
  options = [],
  required = false,
  disabled = false,
  error = "",
  min,
  max,
  rows = 4,
}) {
  const commonProps = {
    id: name,
    name,
    value: value ?? "",
    onChange,
    placeholder,
    required,
    disabled,
    className: error ? "form-control input-error" : "form-control",
  };

  return (
    <div className="form-group">
      {label && (
        <label htmlFor={name} className="form-label">
          {label}
          {required && <span className="required-mark"> *</span>}
        </label>
      )}

      {type === "textarea" ? (
        <textarea
          {...commonProps}
          rows={rows}
        />
      ) : type === "select" ? (
        <select {...commonProps}>
          {placeholder && <option value="">{placeholder}</option>}

          {options.map((option) => {
            const optionValue =
              typeof option === "object" ? option.value : option;

            const optionLabel =
              typeof option === "object" ? option.label : option;

            return (
              <option key={optionValue} value={optionValue}>
                {optionLabel}
              </option>
            );
          })}
        </select>
      ) : (
        <input
          {...commonProps}
          type={type}
          min={min}
          max={max}
        />
      )}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default Field;
