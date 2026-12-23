
const isValidEmail = (email) => {
    return (
        typeof email === "string" &&
        /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())
    );
};

const isStrongPassword = (password) => {
    return (
        typeof password === "string" &&
        password.length >= 8 &&
        /[A-Z]/.test(password) &&
        /[a-z]/.test(password) &&
        /[0-9]/.test(password) &&
        /[^A-Za-z0-9]/.test(password)
    );
};

const isValidPhone = (phone) => {
    return typeof phone === "string" && /^[0-9]{10}$/.test(phone);
};

const passwordRequirements =
    "Password must contain at least 8 characters, including an uppercase letter, a lowercase letter, a number and a special character.";

module.exports = {
    isValidEmail,
    isStrongPassword,
    isValidPhone,
    passwordRequirements
};
