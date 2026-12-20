import { Link } from 'react-router-dom';

function About() {
  return (
    <div className="page-container">
      <h1>About &amp; Help</h1>
      <p className="page-subtitle">
        Campus Lost &amp; Found is a student-built platform to help recover
        misplaced belongings on campus.
      </p>

      <div className="info-box">
        <h2>How It Works</h2>
        <ul>
          <li>
            <strong>Lost something?</strong> Check the{' '}
            <Link to="/browse">Browse Items</Link> page first to see if someone
            already reported it, or submit a{' '}
            <Link to="/report-lost">Lost Item</Link> report.
          </li>
          <li>
            <strong>Found something?</strong> Submit a{' '}
            <Link to="/report-found">Found Item</Link> report with the location
            and a way for the owner to contact you.
          </li>
          <li>
            <strong>Returning an item:</strong> Meet in a public campus area or
            leave valuable items (like ID cards or laptops) with Campus Security
            or the Student Help Desk.
          </li>
        </ul>
      </div>

      <div className="info-box">
        <h2>Starter Project Notes (RepoRevive)</h2>
        <p>
          This application is intentionally an early-stage starter repository.
          Participants can check the <code>README.md</code> file and{' '}
          <code>TODO</code> comments in the source code for the core features
          left to implement.
        </p>
      </div>
    </div>
  );
}

export default About;
