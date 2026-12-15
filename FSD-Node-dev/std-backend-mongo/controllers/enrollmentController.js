const studentModel = require("../models/studentModel");
const Enrollment = require("../models/enrollmentModel");

const getMyEnrollments = async (req, res, next) => {
  try {
    const student = await studentModel.findOne({ email: req.user.email });
    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found for this account",
      });
    }

    const enrollments = await Enrollment.find({ student: student._id })
      .populate("course", "name duration fees")
      .populate("payment", "amount currency status paidAt");

    return res.status(200).json({
      success: true,
      data: enrollments,
      count: enrollments.length,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMyEnrollments };
