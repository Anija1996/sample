
const errorHandler = (err, req, res, next) => {
    console.error("Error:", err.message);

    let statusCode = err.statusCode || 500;
    let message =
        statusCode === 500
            ? "Internal server error"
            : err.message || "Request failed";

    if (err.code === 11000) {
        statusCode = 409;
        message = "A record with this information already exists.";
    }

    if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors || {})
            .map((validationError) => validationError.message)
            .join(", ");
    }

    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid resource ID.";
    }

    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request body"
        });
    }

    res.status(statusCode).json({
        success: false,
        message
    });
};

module.exports = errorHandler;
