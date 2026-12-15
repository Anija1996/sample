const courseModel = require("../models/courseModel");
const studentModel = require("../models/studentModel");
const AppError = require("../utils/AppError");

const createStudent = async (req, res, next) => {
  try {
    const { name, email, age, course } = req.body;

    const isCourseExists = await courseModel.findById(course);
    if (!isCourseExists) {
      return res.status(404).json({
        message: "Course not found",
        success: false,
      });
    }
    const student = await studentModel.create({
      name,
      email,
      age,
      course,
    });
    res.status(201).json({
      success: true,
      data: student,
      message: "Student created successfully",
    });
  } catch (error) {
    next(error);
  }
};

const getAllStudents = async (req, res, next) => {
  const students = await studentModel
    .find()
    .populate("course", "name duration fees");
  res.status(200).json({
    success: true,
    data: students,
    count: students.length,
  });
};

const updateStudent = async (req, res, next) => {
  try {
    const { name, email, age, course } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name;
    if (email !== undefined) updates.email = email;
    if (age !== undefined) updates.age = age;
    if (course !== undefined) {
      const isCourseExists = await courseModel.findById(course);
      if (!isCourseExists) {
        return res.status(404).json({
          message: "Course not found",
          success: false,
        });
      }
      updates.course = course;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "At least one student field must be provided",
        success: false,
      });
    }

    const student = await studentModel.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true },
    );
    if (!student) {
      return res.status(404).json({
        message: "Student not found",
        success: false,
      });
    }

    res.status(200).json({
      success: true,
      data: student,
      message: "Student updated successfully",
    });
  } catch (error) {
    next(error);
  }
};

const deleteStudent = async (req, res, next) => {
  try {
    const student = await studentModel.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({
        message: "Student not found",
        success: false,
      });
    }

    res.status(200).json({
      success: true,
      data: student,
      message: "Student deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
module.exports = {
  createStudent,
  getAllStudents,
  updateStudent,
  deleteStudent,
};
