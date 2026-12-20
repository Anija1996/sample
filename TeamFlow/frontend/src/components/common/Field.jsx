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
  readOnly = false,
  error = "",
  min,
  max,
  rows = 4,
  autoComplete,
  maxLength,
  inputMode,
}) {
  const [showPassword, setShowPassword] = useState(false);

  const commonProps = {
    id: name,
    name,
    value: value ?? "",
    onChange: readOnly || disabled ? undefined : onChange,
    placeholder,
    required,
    disabled,
    readOnly,
    autoComplete,
    maxLength,
    inputMode,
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
        <select
          {...commonProps}
          disabled={disabled || readOnly}
        >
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
      ) : isPassword ? (
        <div className="password-field">
          <input
            {...commonProps}
            type={inputType}
            min={min}
            max={max}
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword((previous) => !previous)}
            disabled={disabled || readOnly}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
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