
import { Link } from "react-router-dom";

function LandingPage() {
  const features = [
    {
      number: "01",
      title: "Project Management",
      description:
        "Create projects, organize teams, assign responsibilities, and keep every project moving forward.",
      icon: "▦",
    },
    {
      number: "02",
      title: "Smart Task Tracking",
      description:
        "Manage daily work, track task progress, set deadlines, and stay on top of priorities.",
      icon: "✓",
    },
    {
      number: "03",
      title: "Team Collaboration",
      description:
        "Bring project managers and team members together in one organized workspace.",
      icon: "♧",
    },
    {
      number: "04",
      title: "Progress Monitoring",
      description:
        "Get a clear overview of project progress and understand what needs attention.",
      icon: "↗",
    },
  ];

  const smoothScroll = (event, sectionId) => {
    event.preventDefault();

    const target = document.getElementById(sectionId);

    if (!target) return;

    const startPosition = window.scrollY;
    const targetPosition =
      target.getBoundingClientRect().top + window.scrollY;

    const distance = targetPosition - startPosition;
    const duration = 1400;
    let startTime = null;

    const animateScroll = (currentTime) => {
      if (startTime === null) startTime = currentTime;

      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const easedProgress =
        progress < 0.5
          ? 4 * progress * progress * progress
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;

      window.scrollTo(
        0,
        startPosition + distance * easedProgress
      );

      if (progress < 1) {
        requestAnimationFrame(animateScroll);
      }
    };

    requestAnimationFrame(animateScroll);
  };

  return (
    <div className="landing-page">
      <nav className="landing-navbar">
        <Link
          to="/"
          className="landing-brand"
          onClick={(event) => smoothScroll(event, "home")}
        >
          <span className="landing-brand-icon">T</span>
          <span>TeamFlow</span>
        </Link>

        <div className="landing-nav-links">
          <a
            href="#home"
            onClick={(event) => smoothScroll(event, "home")}
          >
            Home
          </a>

          <a
            href="#features"
            onClick={(event) => smoothScroll(event, "features")}
          >
            Features
          </a>

          <a
            href="#about"
            onClick={(event) => smoothScroll(event, "about")}
          >
            About
          </a>
        </div>

        <Link to="/login" className="landing-login-btn">
          Login <span>→</span>
        </Link>
      </nav>

      <main>
        <section className="landing-hero" id="home">
          <div className="landing-hero-content">
            <span className="landing-eyebrow">
              YOUR WORKSPACE. YOUR TEAM. YOUR PROGRESS.
            </span>

            <h1>
              Bring your team's
              <br />
              work <span>together.</span>
            </h1>

            <p>
              Plan projects, manage tasks, and keep your team
              connected. Everything you need to move work
              forward, all in one place.
            </p>

            <div className="landing-hero-actions">
              <Link to="/login" className="landing-primary-btn">
                Get Started <span>→</span>
              </Link>

              <a
                href="#features"
                className="landing-secondary-btn"
                onClick={(event) => smoothScroll(event, "features")}
              >
                Explore Features
              </a>
            </div>

            <div className="landing-hero-note">
              <span className="landing-note-dot"></span>
              One workspace. Better teamwork.
            </div>
          </div>

          <div className="landing-visual">
            <div className="landing-visual-top">
              <div>
                <span className="landing-window-dot"></span>
                <span className="landing-window-dot"></span>
                <span className="landing-window-dot"></span>
              </div>

              <span>TEAMFLOW WORKSPACE</span>
            </div>

            <div className="landing-preview">
              <div className="preview-sidebar">
                <div className="preview-logo">T</div>
                <div className="preview-nav active">▦</div>
                <div className="preview-nav">▤</div>
                <div className="preview-nav">✓</div>
                <div className="preview-nav">♧</div>
              </div>

              <div className="preview-main">
                <div className="preview-heading">
                  <div>
                    <span>WORKSPACE OVERVIEW</span>
                    <h3>Good work starts here.</h3>
                  </div>

                  <div className="preview-avatar">A</div>
                </div>

                <div className="preview-stats">
                  <div>
                    <span>Projects</span>
                    <strong>12</strong>
                    <small>Active projects</small>
                  </div>

                  <div>
                    <span>Tasks</span>
                    <strong>48</strong>
                    <small>Tasks in progress</small>
                  </div>
                </div>

                <div className="preview-projects">
                  <div className="preview-project-heading">
                    <strong>Project Progress</strong>
                    <span>Overview</span>
                  </div>

                  <div className="preview-project-row">
                    <div>
                      <strong>Website Redesign</strong>
                      <span>Design & Development</span>
                    </div>

                    <b>75%</b>

                    <div className="preview-progress">
                      <span style={{ width: "75%" }}></span>
                    </div>
                  </div>

                  <div className="preview-project-row">
                    <div>
                      <strong>Mobile Application</strong>
                      <span>Product Development</span>
                    </div>

                    <b>55%</b>

                    <div className="preview-progress">
                      <span style={{ width: "55%" }}></span>
                    </div>
                  </div>

                  <div className="preview-project-row">
                    <div>
                      <strong>Marketing Campaign</strong>
                      <span>Marketing Team</span>
                    </div>

                    <b>90%</b>

                    <div className="preview-progress">
                      <span style={{ width: "90%" }}></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="landing-floating-card">
              <span>✓</span>

              <div>
                <strong>Progress made simple</strong>
                <small>Keep every task moving.</small>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-features" id="features">
          <div className="landing-section-heading">
            <span>WHAT YOU CAN DO</span>

            <h2>Everything your team needs.</h2>

            <p>
              Simple tools to organize work, manage responsibilities,
              and achieve goals together.
            </p>
          </div>

          <div className="landing-feature-grid">
            {features.map((feature) => (
              <article
                className="landing-feature-card"
                key={feature.number}
              >
                <div className="landing-feature-top">
                  <span className="landing-feature-icon">
                    {feature.icon}
                  </span>

                  <span>{feature.number}</span>
                </div>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>

                <span className="landing-feature-arrow">↗</span>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-about" id="about">
          <div className="landing-about-content">
            <span>ABOUT TEAMFLOW</span>

            <h2>
              A better way to
              <br />
              plan, manage, and <span>achieve.</span>
            </h2>

            <p>
              TeamFlow is a project and task management platform
              designed to help teams organize their work, coordinate
              responsibilities, and achieve project goals more
              efficiently.
            </p>

            <p>
              Managing a project involves more than simply assigning
              tasks. Teams need a clear understanding of their
              responsibilities, deadlines, progress, and priorities.
              TeamFlow brings these essential activities together in
              one organized workspace.
            </p>

            <div className="landing-about-points">
              <div>
                <span>01</span>

                <div>
                  <h3>Organized Projects</h3>

                  <p>
                    Create projects, assign project managers, and
                    keep project information organized.
                  </p>
                </div>
              </div>

              <div>
                <span>02</span>

                <div>
                  <h3>Clear Responsibilities</h3>

                  <p>
                    Assign tasks to team members with priorities,
                    deadlines, and clear ownership.
                  </p>
                </div>
              </div>

              <div>
                <span>03</span>

                <div>
                  <h3>Visible Progress</h3>

                  <p>
                    Track task status and monitor project progress
                    through a centralized dashboard.
                  </p>
                </div>
              </div>

              <div>
                <span>04</span>

                <div>
                  <h3>Better Teamwork</h3>

                  <p>
                    Help administrators, project managers, and team
                    members work together in a shared workspace.
                  </p>
                </div>
              </div>
            </div>

            <div className="landing-about-bottom">
              <div>
                <h3>
                  One platform. Every project. A team moving forward.
                </h3>

                <p>
                  Bring structure to your workflow and make every
                  project easier to manage with TeamFlow.
                </p>
              </div>

              <Link to="/login" className="landing-primary-btn">
                Enter TeamFlow <span>→</span>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <Link
          to="/"
          className="landing-brand"
          onClick={(event) => smoothScroll(event, "home")}
        >
          <span className="landing-brand-icon">T</span>
          <span>TeamFlow</span>
        </Link>

        <span>Organize better. Achieve more.</span>

        <span>© 2026 TeamFlow</span>
      </footer>
    </div>
  );
}

export default LandingPage;
