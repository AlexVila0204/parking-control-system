import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { parkingService } from "../../services/api";
import "./Dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth(); 
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const response = await parkingService.getStats();
      setStats(response.data.stats);
    } catch (error) {
      console.error("Error al cargar estadísticas:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dashboard">
      <h2>Panel de Control</h2>

      {loading ? (
        <p>Cargando estadísticas...</p>
      ) : (
        stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">🚗</div>
              <div className="stat-info">
                <h3>{stats.activeVehicles}</h3>
                <p>Vehículos Activos</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-info">
                <h3>{stats.completedToday}</h3>
                <p>Completados Hoy</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">💰</div>
              <div className="stat-info">
                <h3>${stats.totalRevenue.toFixed(2)}</h3>
                <p>Ingresos del Día</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">📊</div>
              <div className="stat-info">
                <h3>{stats.totalRecords}</h3>
                <p>Total Registros</p>
              </div>
            </div>
          </div>
        )
      )}

      <div className="actions-grid">
        <button
          className="action-card entry"
          onClick={() => navigate("/entry")}
        >
          <span className="action-icon">➕</span>
          <h3>Registrar Entrada</h3>
          <p>Ingresar nuevo vehículo</p>
        </button>

        <button className="action-card exit" onClick={() => navigate("/exit")}>
          <span className="action-icon">➖</span>
          <h3>Registrar Salida</h3>
          <p>Procesar salida y cobro</p>
        </button>

        <button
          className="action-card active"
          onClick={() => navigate("/active")}
        >
          <span className="action-icon">🅿️</span>
          <h3>Vehículos Activos</h3>
          <p>Ver estacionados ahora</p>
        </button>

        <button
          className="action-card history"
          onClick={() => navigate("/history")}
        >
          <span className="action-icon">📋</span>
          <h3>Historial</h3>
          <p>Ver registros completos</p>
        </button>

        {user?.role === "admin" && (
          <button
            className="action-card users"
            onClick={() => navigate("/users")}
          >
            <span className="action-icon">👥</span>
            <h3>Gestión de Usuarios</h3>
            <p>Administrar usuarios del sistema</p>
          </button>
        )}
      </div>
    </div>
  );
};

export default Dashboard;