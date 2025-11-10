import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { parkingService } from '../../services/api';
import { formatDate, formatCurrency, calculateElapsed } from '../../utils/formatters';
import './ParkingForms.css';

const VehicleExit = () => {
  const navigate = useNavigate();
  const [plateNumber, setPlateNumber] = useState('');
  const [vehicleStatus, setVehicleStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [exitData, setExitData] = useState(null);

  const handleCheckVehicle = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setExitData(null);
    setLoading(true);

    try {
      const response = await parkingService.checkByPlate(plateNumber.toUpperCase());
      setVehicleStatus(response.data);

      if (!response.data.found) {
        setError('Vehículo no registrado en el sistema');
      } else if (!response.data.isParked) {
        setError('El vehículo no está actualmente en el estacionamiento');
      }
    } catch (error) {
      setError('Error al verificar vehículo');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterExit = async () => {
    setError('');
    setLoading(true);

    try {
      const response = await parkingService.registerExit(vehicleStatus.record.id);
      setExitData(response.data.record);
      setSuccess('✅ Salida registrada exitosamente');
      
      setTimeout(() => {
        navigate('/history');
      }, 3000);
    } catch (error) {
      setError(error.response?.data?.error || 'Error al registrar salida');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setPlateNumber('');
    setVehicleStatus(null);
    setError('');
    setSuccess('');
    setExitData(null);
  };

  return (
    <div className="parking-container">
      <div className="parking-card">
        <div className="parking-header">
          <button onClick={() => navigate('/')} className="btn-back">
            ← Volver
          </button>
          <h2>➖ Registrar Salida</h2>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {!vehicleStatus?.isParked && !exitData && (
          <form onSubmit={handleCheckVehicle} className="parking-form">
            <div className="form-group">
              <label htmlFor="plateNumber">Número de Placa</label>
              <input
                type="text"
                id="plateNumber"
                value={plateNumber}
                onChange={(e) => setPlateNumber(e.target.value.toUpperCase())}
                placeholder="ABC123"
                required
                disabled={loading}
                style={{ textTransform: 'uppercase' }}
              />
              <small>Ingresa la placa del vehículo a dar salida</small>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Verificando...' : 'Verificar Vehículo'}
            </button>
          </form>
        )}

        {vehicleStatus?.isParked && !exitData && (
          <div className="exit-info">
            <h3>🚗 Vehículo en Estacionamiento</h3>
            
            <div className="info-grid">
              <div className="info-item">
                <strong>Placa:</strong>
                <span>{vehicleStatus.vehicle.plate_number}</span>
              </div>
              <div className="info-item">
                <strong>Tipo:</strong>
                <span>{vehicleStatus.record.vehicle_type}</span>
              </div>
              <div className="info-item">
                <strong>Entrada:</strong>
                <span>{formatDate(vehicleStatus.record.entry_time)}</span>
              </div>
              <div className="info-item">
                <strong>Tiempo:</strong>
                <span>{calculateElapsed(vehicleStatus.record.entry_time)}</span>
              </div>
              <div className="info-item">
                <strong>Horas a cobrar:</strong>
                <span className="highlight">{vehicleStatus.record.hours_to_charge || 1} horas</span>
              </div>
              <div className="info-item">
                <strong>Tarifa:</strong>
                <span>{formatCurrency(vehicleStatus.record.hourly_rate)}/hora</span>
              </div>
            </div>

            <div className="total-box">
              <h4>Total a Cobrar:</h4>
              <p className="total-amount">
                {formatCurrency(vehicleStatus.record.estimated_amount)}
              </p>
            </div>

            <div className="button-group">
              <button onClick={handleReset} className="btn-secondary">
                Cancelar
              </button>
              <button 
                onClick={handleRegisterExit} 
                className="btn-primary"
                disabled={loading}
              >
                {loading ? 'Procesando...' : '💰 Registrar Salida y Cobrar'}
              </button>
            </div>
          </div>
        )}

        {exitData && (
          <div className="exit-receipt">
            <h3>✅ Salida Registrada</h3>
            <div className="receipt-box">
              <h4>📄 Comprobante</h4>
              <div className="receipt-item">
                <span>Placa:</span>
                <strong>{exitData.plate_number}</strong>
              </div>
              <div className="receipt-item">
                <span>Entrada:</span>
                <span>{formatDate(exitData.entry_time)}</span>
              </div>
              <div className="receipt-item">
                <span>Salida:</span>
                <span>{formatDate(exitData.exit_time)}</span>
              </div>
              <div className="receipt-item">
                <span>Horas cobradas:</span>
                <strong>{exitData.hours_charged} horas</strong>
              </div>
              <div className="receipt-item total">
                <span>Total:</span>
                <strong>{formatCurrency(exitData.total_amount)}</strong>
              </div>
            </div>
            
            <button onClick={() => navigate('/history')} className="btn-primary">
              Ver Historial
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default VehicleExit;