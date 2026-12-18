export const validEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export const validateRegister = (form) => {
  if (!form.name.trim()) return "Name is required";
  if (!validEmail(form.email)) return "Enter a valid email";
  if (form.password.length < 6) return "Password must have 6 characters";
  if (form.password !== form.confirmPassword) {
    return "Passwords do not match";
  }
  return "";
};

export const validateLogin = (form) => {
  if (!validEmail(form.email)) return "Enter a valid email";
  if (!form.password) return "Password is required";
  return "";
};

export const validateSession = (form) => {
  if (!form.subject.trim()) return "Subject is required";
  if (!form.studyDate) return "Please select a date";
  if (!form.duration || Number(form.duration) <= 0) {
    return "Enter a valid duration";
  }
  return "";
};