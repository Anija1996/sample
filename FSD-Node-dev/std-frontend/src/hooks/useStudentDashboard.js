import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../services/api.js";

const AUTH_STORAGE_KEY = "student-dashboard-auth";
const EMPTY_STUDENT = { name: "", email: "", age: "", course: "" };
const EMPTY_COURSE = { name: "", duration: "", fees: "" };
const INITIAL_REPORT_FILTERS = { ageGroup: "", sort: "name", order: "asc" };

function readSavedAuth() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY)) || null;
  } catch {
    return null;
  }
}

export default function useStudentDashboard() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [report, setReport] = useState(null);
  const [reportPage, setReportPage] = useState(1);
  const [reportFilters, setReportFilters] = useState(INITIAL_REPORT_FILTERS);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [notice, setNotice] = useState(null);
  const [auth, setAuth] = useState(readSavedAuth);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [studentForm, setStudentForm] = useState(EMPTY_STUDENT);
  const [courseForm, setCourseForm] = useState(EMPTY_COURSE);
  const [savingStudent, setSavingStudent] = useState(false);
  const [savingCourse, setSavingCourse] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setPageError("");

    const reportParams = new URLSearchParams({
      page: String(reportPage),
      limit: "6",
      sort: reportFilters.sort,
      order: reportFilters.order,
    });
    if (reportFilters.ageGroup) {
      reportParams.set("ageGroup", reportFilters.ageGroup);
    }

    try {
      const [studentResult, courseResult, reportResult] = await Promise.all([
        apiRequest("/students"),
        apiRequest("/courses"),
        apiRequest(`/reports/students?${reportParams}`),
      ]);

      setStudents(studentResult.data || []);
      setCourses(courseResult.data || []);
      setReport(reportResult);
    } catch (error) {
      setPageError(error.message);
    } finally {
      setLoading(false);
    }
  }, [reportFilters, reportPage]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(null), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return students;

    return students.filter(
      (student) =>
        student.name?.toLowerCase().includes(query) ||
        student.email?.toLowerCase().includes(query) ||
        student.course?.name?.toLowerCase().includes(query),
    );
  }, [search, students]);

  function showNotice(message, type = "success") {
    setNotice({ message, type });
  }

  function openLogin() {
    setAuthMode("login");
    setAuthOpen(true);
  }

  function closeAuth() {
    setAuthOpen(false);
  }

  async function submitAuth(event) {
    event.preventDefault();
    setAuthBusy(true);

    try {
      const isSignup = authMode === "signup";
      const result = await apiRequest(
        `/api/auth/${isSignup ? "signup" : "login"}`,
        {
          method: "POST",
          body: JSON.stringify(
            isSignup
              ? authForm
              : { email: authForm.email, password: authForm.password },
          ),
        },
      );

      if (isSignup) {
        showNotice("Account created. Log in to continue.");
        setAuthMode("login");
        setAuthForm({ name: "", email: authForm.email, password: "" });
        return;
      }

      const nextAuth = { token: result.token, user: result.data };
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextAuth));
      setAuth(nextAuth);
      setAuthOpen(false);
      setAuthForm({ name: "", email: "", password: "" });
      showNotice(`Welcome back, ${result.data.name}.`);
    } catch (error) {
      showNotice(error.message, "error");
    } finally {
      setAuthBusy(false);
    }
  }

  function logout() {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setAuth(null);
    showNotice("You have been logged out.");
  }

  async function submitStudent(event) {
    event.preventDefault();
    setSavingStudent(true);

    try {
      await apiRequest("/students", {
        method: "POST",
        token: auth?.token,
        body: JSON.stringify({
          ...studentForm,
          age: Number(studentForm.age),
        }),
      });

      setStudentForm(EMPTY_STUDENT);
      showNotice("Student added successfully.");
      await loadData();
    } catch (error) {
      showNotice(error.message, "error");
    } finally {
      setSavingStudent(false);
    }
  }

  async function submitCourse(event) {
    event.preventDefault();
    setSavingCourse(true);

    try {
      await apiRequest("/courses", {
        method: "POST",
        body: JSON.stringify({
          ...courseForm,
          fees: Number(courseForm.fees),
        }),
      });

      setCourseForm(EMPTY_COURSE);
      showNotice("Course added successfully.");
      await loadData();
    } catch (error) {
      showNotice(error.message, "error");
    } finally {
      setSavingCourse(false);
    }
  }

  function updateReportFilters(nextFilters) {
    setReportPage(1);
    setReportFilters(nextFilters);
  }

  return {
    students,
    courses,
    report,
    reportPage,
    setReportPage,
    reportFilters,
    setReportFilters: updateReportFilters,
    search,
    setSearch,
    filteredStudents,
    loading,
    pageError,
    loadData,
    notice,
    dismissNotice: () => setNotice(null),
    auth,
    authOpen,
    authMode,
    setAuthMode,
    authForm,
    setAuthForm,
    authBusy,
    openLogin,
    closeAuth,
    submitAuth,
    logout,
    studentForm,
    setStudentForm,
    savingStudent,
    submitStudent,
    courseForm,
    setCourseForm,
    savingCourse,
    submitCourse,
  };
}
