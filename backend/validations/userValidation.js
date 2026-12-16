const userValidation = (req, res, next) => {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
        return res.status(400).json({
        success: false,
        message: "Please provide all required fields",
        });
    }

    next();
};

module.exports = userValidation;