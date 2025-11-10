import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/Layout/ProtectedRoute';
import Navbar from './components/Layout/Navbar';
import Login from './components/Auth/Login';
import Dashboard from './components/Parking/Dashboard';
import VehicleEntry from './components/Parking/VehicleEntry';
import VehicleExit from './components/Parking/VehicleExit';
import ActiveVehicles from './components/Parking/ActiveVehicles';
import History from './components/Parking/History';
import CreateUser from './components/Admin/CreateUser';
import UserManagement from './components/Admin/UserManagement';
import './App.css';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Ruta pública */}
          <Route path="/login" element={<Login />} />

          {/* Rutas protegidas */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <div className="app-container">
                  <Navbar />
                  <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/entry" element={<VehicleEntry />} />
                    <Route path="/exit" element={<VehicleExit />} />
                    <Route path="/active" element={<ActiveVehicles />} />
                    <Route path="/history" element={<History />} />
                    <Route path="*" element={<Navigate to="/" replace />} />
                    <Route path="/users" element={<UserManagement />} />
                    <Route path="/users/create" element={<CreateUser />} />
                  </Routes>
                </div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;