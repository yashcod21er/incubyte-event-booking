const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

const validateEmail = (email) => {
  if (!email.trim()) return "Enter your email address.";
  if (!EMAIL.test(email.trim())) return "Enter an email address like name@example.com.";
  return undefined;
};

const withoutBlanks = (errors) =>
  Object.fromEntries(Object.entries(errors).filter(([, message]) => message));

export const validateLogin = ({ email, password }) =>
  withoutBlanks({
    email: validateEmail(email),
    password: password ? undefined : "Enter your password.",
  });

export const validateRegistration = ({ name, email, password }) =>
  withoutBlanks({
    name: name.trim() ? undefined : "Enter your name.",
    email: validateEmail(email),
    password:
      password.length >= MIN_PASSWORD_LENGTH
        ? undefined
        : `Use at least ${MIN_PASSWORD_LENGTH} characters.`,
  });
