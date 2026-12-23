
import { useState } from "react";
import { Link } from "react-router-dom";

function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);

  const features = [
    {
      number: "01",
      icon: "▦",
      title: "Project Management",
      description:
        "Create projects, organize teams, assign responsibilities, and keep every project moving forward.",
    },
    {
      number: "02",
      icon: "✓",
      title: "Smart Task Tracking",
      description:
        "Manage daily work, track task progress, set deadlines, and stay on top of priorities.",
    },
    {
      number: "03",
      icon: "♧",
      title: "Team Collaboration",
      description:
        "Bring project managers and team members together in one organized workspace.",
    },
    {
      number: "04",
      icon: "↗",
      title: "Progress Monitoring",
      description:
        "Get a clear overview of project progress and understand what needs attention.",
    },
  ];

  const benefits = [
    {
      number: "01",
      title: "Organized Projects",
      description:
        "Create projects, assign project managers, and keep project information organized.",
    },
    {
      number: "02",
      title: "Clear Responsibilities",
      description:
        "Assign tasks to team members with priorities, deadlines, and clear ownership.",
    },
    {
      number: "03",
      title: "Visible Progress",
      description:
        "Track task status and monitor project progress through a centralized dashboard.",
    },
    {
      number: "04",
      title: "Better Teamwork",
      description:
        "Help administrators, project managers, and team members work together in a shared workspace.",
    },
  ];

  const projects = [
    {
      name: "Website Redesign",
      category: "Design & Development",
      progress: 75,
    },
    {
      name: "Mobile Application",
      category: "Product Development",
      progress: 55,
    },
    {
      name: "Marketing Campaign",
      category: "Marketing Team",
      progress: 90,
    },
  ];

  return (
    <div className="landing-page min-vh-100">
      {/* Navigation */}
        <nav className="navbar navbar-expand-lg tf-dark-navbar sticky-top">        <div className="container py-2">
          <Link
            to="/"
            className="navbar-brand fw-bold fs-4 d-flex align-items-center gap-2"
            onClick={() => setMenuOpen(false)}
          >
            <span className="tf-logo">✦</span>
            <span className="tf-brand-text">TeamFlow</span>
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className={`collapse navbar-collapse ${menuOpen ? "show" : ""}`}>
            <div className="navbar-nav mx-auto gap-lg-4">
              {["Home", "Features", "About"].map((item) => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  className="nav-link text-white-50"                  onClick={() => setMenuOpen(false)}
                >
                  {item}
                </a>
              ))}
            </div>

            <Link
              to="/login"
              className="btn btn-outline-light rounded-pill px-4 mt-3 mt-lg-0"
            >
              Login →
            </Link>
          </div>
        </div>
      </nav>

      <main>
        {/* Hero */}
        <section id="home" className="py-5">
          <div className="container py-lg-5">
            <div className="row align-items-center g-5">
              <div className="col-lg-6">
                <span className="tf-eyebrow">
                  YOUR WORKSPACE. YOUR TEAM. YOUR PROGRESS.
                </span>

                <h1 className="display-3 fw-bold mt-4 mb-4">
                  Bring your team's work{" "}
                  <span className="tf-orange">together.</span>
                </h1>

                <p className="fs-5 text-secondary mb-4">
                  Plan projects, manage tasks, and keep your team connected.
                  Everything you need to move work forward, all in one place.
                </p>

                <div className="d-flex flex-wrap gap-3">
                  <Link
                    to="/login"
                    className="btn tf-primary-btn btn-lg rounded-pill px-4"
                  >
                    Get Started →
                  </Link>

                  <a
                    href="#features"
                    className="btn btn-outline-dark btn-lg rounded-pill px-4"
                  >
                    Explore Features
                  </a>
                </div>

                <p className="small text-secondary mt-4">
                  <span className="tf-orange">●</span> One workspace. Better
                  teamwork.
                </p>
              </div>

              {/* Workspace Preview */}
              <div className="col-lg-6">
                <div className="card border rounded-4 shadow-sm p-3 p-md-4">
                  <div className="d-flex justify-content-between align-items-center border-bottom pb-3 mb-3">
                    <div className="d-flex align-items-center gap-2">
                      <span className="tf-logo tf-logo-small">✦</span>
                      <strong>TeamFlow</strong>
                    </div>
                    <small className="text-secondary">WORKSPACE</small>
                  </div>

                  <div className="row g-0">
                    <div className="col-2 border-end text-center py-3">
                      {["▦", "▤", "✓", "♧"].map((icon, index) => (
                        <div
                          key={index}
                          className={`py-3 ${
                            index === 0
                              ? "tf-orange fw-bold"
                              : "text-secondary"
                          }`}
                        >
                          {icon}
                        </div>
                      ))}
                    </div>

                    <div className="col-10 ps-3">
                      <div className="d-flex justify-content-between align-items-center mb-4">
                        <div>
                          <small className="tf-eyebrow">
                            WORKSPACE OVERVIEW
                          </small>
                          <h5 className="fw-bold mt-1 mb-0">
                            Welcome to TeamFlow
                          </h5>
                        </div>
                        <div className="tf-avatar">A</div>
                      </div>

                      <div className="row g-2 mb-3">
                        <div className="col-6">
                          <div className="card bg-light border-0 rounded-3 p-3">
                            <small className="text-secondary">Projects</small>
                            <h3 className="fw-bold mt-2 mb-0">12</h3>
                            <small className="text-secondary">
                              Total projects
                            </small>
                          </div>
                        </div>

                        <div className="col-6">
                          <div className="card bg-light border-0 rounded-3 p-3">
                            <small className="text-secondary">Tasks</small>
                            <h3 className="fw-bold mt-2 mb-0">48</h3>
                            <small className="text-secondary">
                              Total tasks
                            </small>
                          </div>
                        </div>
                      </div>

                      <div className="card bg-light border-0 rounded-3 p-3">
                        <div className="d-flex justify-content-between mb-3">
                          <strong>Project Progress</strong>
                          <small className="text-secondary">Overview</small>
                        </div>

                        {projects.map((project) => (
                          <div className="mb-3" key={project.name}>
                            <div className="d-flex justify-content-between">
                              <div>
                                <small className="fw-semibold">
                                  {project.name}
                                </small>
                                <div>
                                  <small className="text-secondary">
                                    {project.category}
                                  </small>
                                </div>
                              </div>

                              <small className="tf-orange fw-semibold">
                                {project.progress}%
                              </small>
                            </div>

                            <div
                              className="progress mt-2"
                              style={{ height: "6px" }}
                            >
                              <div
                                className="progress-bar tf-progress-bar"
                                role="progressbar"
                                style={{ width: `${project.progress}%` }}
                                aria-valuenow={project.progress}
                                aria-valuemin="0"
                                aria-valuemax="100"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card border-0 shadow-sm rounded-3 p-3 mt-3 ms-auto tf-floating-card">
                  <strong className="tf-orange">
                    ✓ Progress made simple
                  </strong>
                  <small className="text-secondary mt-1">
                    Keep every task moving.
                  </small>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features - Dark Section */}
        <section id="features" className="tf-dark-section py-5">
          <div className="container py-lg-5">
            <div className="text-center mb-5">
              <span className="tf-eyebrow">WHAT YOU CAN DO</span>

              <h2 className="display-6 fw-bold mt-3 text-white">
                Everything your team needs.
              </h2>

              <p className="text-white-50 mx-auto mt-3 tf-description">
                Simple tools to organize work, manage responsibilities,
                and achieve goals together.
              </p>
            </div>

            <div className="row g-4">
              {features.map((feature) => (
                <div className="col-sm-6 col-lg-3" key={feature.number}>
                  <div className="card h-100 rounded-4 shadow-sm tf-dark-card">
                    <div className="card-body p-4">
                      <div className="d-flex justify-content-between align-items-center mb-4">
                        <span className="tf-feature-icon">
                          {feature.icon}
                        </span>

                        <small className="text-white-50">
                          {feature.number}
                        </small>
                      </div>

                      <h5 className="fw-bold text-white">
                        {feature.title}
                      </h5>

                      <p className="text-white-50 mt-3 mb-0">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="py-5">
          <div className="container py-lg-5">
            <div className="row g-5">
              <div className="col-lg-5">
                <span className="tf-eyebrow">ABOUT TEAMFLOW</span>

                <h2 className="display-5 fw-bold mt-3 mb-4">
                  A better way to plan, manage, and{" "}
                  <span className="tf-orange">achieve.</span>
                </h2>

                <p className="text-secondary">
                  TeamFlow is a project and task management platform designed
                  to help teams organize their work, coordinate responsibilities,
                  and achieve project goals more efficiently.
                </p>

                <p className="text-secondary">
                  Managing a project involves more than simply assigning tasks.
                  Teams need a clear understanding of their responsibilities,
                  deadlines, progress, and priorities. TeamFlow brings these
                  essential activities together in one organized workspace.
                </p>
              </div>

              <div className="col-lg-7">
                <div className="row g-4">
                  {benefits.map((benefit) => (
                    <div className="col-md-6" key={benefit.number}>
                      <div className="card h-100 border rounded-4 p-3">
                        <div className="card-body">
                          <span className="tf-orange fw-bold fs-5">
                            {benefit.number}
                          </span>

                          <h5 className="fw-bold mt-3">
                            {benefit.title}
                          </h5>

                          <p className="text-secondary mb-0">
                            {benefit.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Call to Action - Dark Panel */}
            <div className="card border-0 rounded-4 p-4 p-lg-5 mt-5 tf-dark-cta">
              <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center gap-4">
                <div>
                  <h4 className="fw-bold text-white">
                    One platform. Every project. A team moving forward.
                  </h4>

                  <p className="text-white-50 mb-0">
                    Bring structure to your workflow and make every project
                    easier to manage with TeamFlow.
                  </p>
                </div>

                <Link
                  to="/login"
                  className="btn tf-primary-btn rounded-pill px-4 py-2 flex-shrink-0"
                >
                  Enter TeamFlow →
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
            <footer className="tf-dark-footer py-4">        
            <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
            <Link to="/" className="text-white text-decoration-none fw-bold fs-5">
            <span className="tf-orange">✦</span> TeamFlow
            </Link>

          <span className="small text-white">
            Organize better. Achieve more.
          </span>

          <span className="small text-white">
            © 2026 TeamFlow
          </span>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
