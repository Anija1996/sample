
import { useState } from "react";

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
  const [showPassword, setShowPassword] = useState(false);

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

  const isPassword = type === "password";
  const inputType = isPassword
    ? showPassword
      ? "text"
      : "password"
    : type;

  return (
    <div className="field-group">
      {label && (
        <label htmlFor={name}>
          {label}
          {required && <span className="required-mark"> *</span>}
        </label>
      )}

      {type === "textarea" ? (
        <textarea {...commonProps} rows={rows} />
      ) : type === "select" ? (
        <select {...commonProps}>
          {placeholder && (
            <option value="">{placeholder}</option>
          )}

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
      ) : isPassword ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            position: "relative",
          }}
        >
          <input
            {...commonProps}
            type={inputType}
            min={min}
            max={max}
            style={{ flex: 1, minWidth: 0 }}
          />

          <button
            type="button"
            onClick={() => setShowPassword((previous) => !previous)}
            disabled={disabled}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            style={{
              border: "none",
              background: "transparent",
              color: "inherit",
              cursor: disabled ? "not-allowed" : "pointer",
              padding: "8px 12px",
              marginLeft: "-48px",
              zIndex: 1,
              fontSize: "13px",
              fontWeight: 600,
            }}
          >
            {showPassword ? "Hide" : "Show"}
          </button>
        </div>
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
