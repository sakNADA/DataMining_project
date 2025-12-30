import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './Components/Sidebar';
import Topbar from './Components/Topbar';
import Datasets from './pages/Datasets';
import Preprocessing from './pages/Preprocessing';
import ModelTraining from './pages/ModelTraining';
import Prediction from './pages/Prediction';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';


function App() {
  const [darkMode, setDarkMode] = useState(false);

  return (
    <div className={darkMode ? 'bg-dark text-white' : 'bg-light text-dark'} style={{ minHeight: '100vh' }}>
      <div className="d-flex min-vh-100">

        <Sidebar darkMode={darkMode} />
        <div className="flex-grow-1">
          <Topbar darkMode={darkMode} setDarkMode={setDarkMode} />
          <div className="p-4">
            <Routes>
              <Route path="/" element={<Navigate to="/datasets" replace />} />
              <Route path="/datasets" element={<Datasets darkMode={darkMode} />} />
              <Route path="/preprocessing" element={<Preprocessing darkMode={darkMode} />} />
              <Route path="/training" element={<ModelTraining darkMode={darkMode} />} />
              <Route path="/prediction" element={<Prediction darkMode={darkMode} />} />
            </Routes>
          </div>
        </div>
      </div>
      <ToastContainer position="top-right" autoClose={3000} />
    </div>
  );
}

export default App;
