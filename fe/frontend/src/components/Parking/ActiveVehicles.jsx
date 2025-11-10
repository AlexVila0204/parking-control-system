import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { parkingService } from '../../services/api';
import { formatDate, formatCurrency, calculateElapsed } from '../../utils/formatters';
import './ParkingTables.css';

const ActiveVehicles = () => {
  const navigate = useNavigate();
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadActiveVehicles();
    
    // Recargar cada 30 segundos
    const interval = setInterval(loadActiveVehicles, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadActiveVehicles = async () => {
    try {
      const response = await parkingService.getActive();
      setVehicles(response.data.records);
      setError('');
    } catch (error) {
      setError('Error al cargar vehículos activos');
    } finally {
      setLoading(false);
    }
  };

  const handleExit = (plateNumber) => {
    navigate('/exit', { state: { plateNumber } });
  };

  if (loading) {
    return (
      <div className="parking-container">
        <div className="parking-card">
          <p>Cargando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="parking-container">
      <div className="parking-card wide">
        <div className="parking-header">
          <button onClick={() => navigate('/')} className="btn-back">
            ← Volver
          </button>
          <h2>🅿️ Vehículos Activos</h2>
          <button onClick={loadActiveVehicles} className="btn-refresh">
            🔄 Actualizar
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {vehicles.length === 0 ? (
          <div className="empty-state">
            <p>No hay vehículos en el estacionamiento</p>
            <button onClick={() => navigate('/entry')} className="btn-primary">
              Registrar Entrada
            </button>
          </div>
        ) : (
          <>
            <div className="table-info">
              <p><strong>{vehicles.length}</strong> vehículo(s) activo(s)</p>
            </div>

            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Placa</th>
                    <th>Tipo</th>
                    <th>Entrada</th>
                    <th>Tiempo</th>
                    <th>Horas</th>
                    <th>Tarifa</th>
                    <th>Estimado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {vehicles.map((vehicle) => (
                    <tr key={vehicle.id}>
                      <td><strong>{vehicle.plate_number}</strong></td>
                      <td>{vehicle.vehicle_type}</td>
                      <td>{formatDate(vehicle.entry_time)}</td>
                      <td>{calculateElapsed(vehicle.entry_time)}</td>
                      <td className="highlight">{vehicle.hours_to_charge}</td>
                      <td>{formatCurrency(vehicle.hourly_rate)}</td>
                      <td className="amount">{formatCurrency(vehicle.estimated_amount)}</td>
                      <td>
                        <button 
                          onClick={() => handleExit(vehicle.plate_number)}
                          className="btn-action exit"
                        >
                          Salida
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ActiveVehicles;