import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search Input State
  const [searchTerm, setSearchTerm] = useState("");

  // Drive Form State Values
  const [companyName, setCompanyName] = useState("");
  const [jobRole, setJobRole] = useState("");
  const [packageLpa, setPackageLpa] = useState("");
  const [minCgpa, setMinCgpa] = useState("");
  const [maxBacklogs, setMaxBacklogs] = useState("");

  // Student Form State Values
  const [rollNumber, setRollNumber] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [studentCgpa, setStudentCgpa] = useState("");
  const [studentBacklogs, setStudentBacklogs] = useState("");

  const fetchEligibilityData = () => {
    setLoading(true);
    fetch("http://localhost:5000/api/analytics/eligible-students")
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success) {
          setData(resData.data);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching analytics data:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchEligibilityData();
  }, []);

  // Handle Placement Drive Submit
  const handleDriveSubmit = (e) => {
    e.preventDefault();
    const newDrive = {
      company_name: companyName,
      job_role: jobRole,
      package_lpa: parseFloat(packageLpa),
      min_cgpa: parseFloat(minCgpa),
      max_active_backlogs: parseInt(maxBacklogs),
    };

    fetch("http://localhost:5000/api/analytics/add-drive", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newDrive),
    })
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success) {
          alert("🚀 New Drive Requirements Published!");
          setCompanyName("");
          setJobRole("");
          setPackageLpa("");
          setMinCgpa("");
          setMaxBacklogs("");
          fetchEligibilityData();
        } else {
          alert("Error: " + resData.error);
        }
      });
  };

  // Handle Student Profile Submit
  const handleStudentSubmit = (e) => {
    e.preventDefault();
    const newStudent = {
      roll_number: rollNumber,
      first_name: firstName,
      last_name: lastName,
      email: email,
      current_cgpa: parseFloat(studentCgpa),
      active_backlogs: parseInt(studentBacklogs),
    };

    fetch("http://localhost:5000/api/analytics/add-student", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newStudent),
    })
      .then((res) => res.json())
      .then((resData) => {
        if (resData.success) {
          alert(
            "🎯 Student Registered Successfully! Recalculating candidate matches...",
          );
          setRollNumber("");
          setFirstName("");
          setLastName("");
          setEmail("");
          setStudentCgpa("");
          setStudentBacklogs("");
          fetchEligibilityData();
        } else {
          alert("Error: " + resData.error);
        }
      })
      .catch((err) => console.error("Error sending student data:", err));
  };

  // 🛑 GLOBAL SCOPE: Handle Database Hard Reset (Fixed & Moved out of handleStudentSubmit)
  const handleDatabaseReset = () => {
    if (
      window.confirm(
        "⚠️ WARNING: This will permanently delete all students, drives, and matching criteria records. Proceed?",
      )
    ) {
      fetch("http://localhost:5000/api/analytics/reset-database", {
        method: "POST",
      })
        .then((res) => res.json())
        .then((resData) => {
          if (resData.success) {
            alert("💥 System Database Wiped Successfully!");
            fetchEligibilityData(); // Refresh table to show 0 matches
          } else {
            alert("Error resetting database: " + resData.error);
          }
        })
        .catch((err) => console.error("Error clearing database:", err));
    }
  };

  // 🔍 FILTERS DATA LIVE BASED ON SEARCH TERM (Checks Student Name or Company Name)
  const filteredData = data.filter((row) => {
    const searchStr = searchTerm.toLowerCase();
    return (
      row.student_name.toLowerCase().includes(searchStr) ||
      row.company_name.toLowerCase().includes(searchStr) ||
      row.job_role.toLowerCase().includes(searchStr)
    );
  });

  return (
    <div className="dashboard-container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
        <div>
          <h1>💎 Placement Nexus Command Matrix</h1>
          <p>Real-time candidate eligibility matching pipeline execution network</p>
        </div>
        <button onClick={handleDatabaseReset} className="submit-btn red-btn" style={{ marginTop: 0, padding: '12px 20px' }}>
          🛑 Clear All System Data
        </button>
      </header>

      {/* DOUBLE FORM ROW INPUT CARDS */}
      <div className="forms-row-layout">
        {/* Drive Module */}
        <div className="form-container">
          <h2>⚡ Configure New Placement Drive Criteria</h2>
          <form onSubmit={handleDriveSubmit} className="vertical-form">
            <input
              type="text"
              placeholder="Company Name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Job Role"
              value={jobRole}
              onChange={(e) => setJobRole(e.target.value)}
              required
            />
            <input
              type="number"
              step="0.1"
              placeholder="Package (LPA)"
              value={packageLpa}
              onChange={(e) => setPackageLpa(e.target.value)}
              required
            />
            <input
              type="number"
              step="0.01"
              placeholder="Minimum CGPA"
              value={minCgpa}
              onChange={(e) => setMinCgpa(e.target.value)}
              required
            />
            <input
              type="number"
              placeholder="Max Backlogs Allowed"
              value={maxBacklogs}
              onChange={(e) => setMaxBacklogs(e.target.value)}
              required
            />
            <button type="submit" className="submit-btn green-btn">
              Publish Drive Requirements
            </button>
          </form>
        </div>

        {/* Student Enrollment Module */}
        <div className="form-container">
          <h2>👤 Enroll New Candidate Profile</h2>
          <form onSubmit={handleStudentSubmit} className="vertical-form">
            <input
              type="text"
              placeholder="Roll Number (e.g. CS202610)"
              value={rollNumber}
              onChange={(e) => setRollNumber(e.target.value)}
              required
            />
            <div className="name-inputs">
              <input
                type="text"
                placeholder="First Name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Last Name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
              />
            </div>
            <input
              type="email"
              placeholder="Institutional Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="number"
              step="0.01"
              placeholder="Current CGPA"
              value={studentCgpa}
              onChange={(e) => setStudentCgpa(e.target.value)}
              required
            />
            <input
              type="number"
              placeholder="Active Backlogs Count"
              value={studentBacklogs}
              onChange={(e) => setStudentBacklogs(e.target.value)}
              required
            />
            <button type="submit" className="submit-btn blue-btn">
              Register Student Metrics
            </button>
          </form>
        </div>
      </div>

      {/* LIVE SEARCH ACTION BAR */}
      <div className="search-action-bar">
        <div className="metric-card">
          <h3>
            Active Matches Found: <strong>{filteredData.length}</strong>
          </h3>
        </div>
        <input
          type="text"
          className="search-input"
          placeholder="⚡ Filter real-time engine rows by Name, Entity or Job Profile..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <p className="loading-text">Processing core database telemetry...</p>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Email</th>
                <th>Current CGPA</th>
                <th>Active Backlogs</th>
                <th>Matched Drive</th>
                <th>Role Offered</th>
                <th>CTC Package</th>
              </tr>
            </thead>
            <tbody>
              {filteredData.map((row, index) => (
                <tr key={index}>
                  <td>
                    <strong>{row.student_name}</strong>
                  </td>
                  <td>{row.email}</td>
                  <td>{row.current_cgpa}</td>
                  <td>{row.active_backlogs}</td>
                  <td>
                    <span className="badge">{row.company_name}</span>
                  </td>
                  <td>{row.job_role}</td>
                  <td>{row.package_lpa} LPA</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default App;