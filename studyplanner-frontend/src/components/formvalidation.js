
export const validateLogin = (form) => {
  if (!form.email.trim()) {
    return "Please enter your email";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    return "Please enter a valid email";
  }

  if (!form.password.trim()) {
    return "Please enter your password";
  }

  return "";
};

export const validateRegister = (form) => {
  if (!form.name.trim()) {
    return "Please enter your name";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    return "Please enter a valid email";
  }

  if (form.password.length < 6) {
    return "Password must contain at least 6 characters";
  }

  if (form.password !== form.confirmPassword) {
    return "Passwords do not match";
  }

  return "";
};
