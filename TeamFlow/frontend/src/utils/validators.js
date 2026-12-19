
export function validateEmail(email) {
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return pattern.test(email);
}

export function validateRequired(value, fieldName) {
  if (!String(value || "").trim()) {
    return `${fieldName} is required.`;
  }

  return "";
}

export function validatePassword(password) {
  if (!password || password.length < 8) {
    return "Password must contain at least 8 characters.";
  }

  return "";
}

export function validateConfirmPassword(password, confirmPassword) {
  if (password !== confirmPassword) {
    return "Passwords do not match.";
  }

  return "";
}

export function validateDateRange(startDate, endDate) {
  if (!startDate || !endDate) return "";

  if (new Date(endDate) < new Date(startDate)) {
    return "The end date cannot be before the start date.";
  }

  return "";
}

export function validateLoginForm(form) {
  if (!form.role) {
    return "Please select your role.";
  }

  if (!validateEmail(form.email)) {
    return "Please enter a valid email address.";
  }

  if (!form.password) {
    return "Please enter your password.";
  }

  return "";
}
