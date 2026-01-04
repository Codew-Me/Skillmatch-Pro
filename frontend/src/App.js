import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import './App.css';
import Home from './components/Home';
import PersonnelList from './components/PersonnelList';
import SkillList from './components/SkillList';
import ProjectList from './components/ProjectList';
import Matching from './components/Matching';
import UtilizationDashboard from './components/UtilizationDashboard';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="container">
            <h1 className="navbar-brand">
              <img src="/logo.png" alt="SkillMatch Pro Logo" className="brand-logo" />
              Skillmatch Pro
            </h1>
            <ul className="navbar-nav">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/personnel">Personnel</Link></li>
              <li><Link to="/skills">Skills</Link></li>
              <li><Link to="/projects">Projects</Link></li>
              <li><Link to="/matching">Matching</Link></li>
              <li><Link to="/utilization">Utilization</Link></li>
            </ul>
          </div>
        </nav>

        <main className="main-content">
          <div className="container">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/personnel" element={<PersonnelList />} />
              <Route path="/skills" element={<SkillList />} />
              <Route path="/projects" element={<ProjectList />} />
              <Route path="/matching" element={<Matching />} />
              <Route path="/utilization" element={<UtilizationDashboard />} />
            </Routes>
          </div>
        </main>

        <footer className="app-footer">
          <div className="container">
            <p>&copy; 2026 SkillMatch Pro. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;

