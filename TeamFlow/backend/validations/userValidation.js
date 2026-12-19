
const userValidation = (req, res, next) => {
  const { name, email, password, role } = req.body;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    password.length < 8 ||
    !["Project Manager", "Team Member"].includes(role)
  ) {
    return res.status(400).json({
      success: false,
      message:
        "Please provide a valid name, email, password (minimum 8 characters), and role",
    });
  }

  next();
};

module.exports = userValidation;
