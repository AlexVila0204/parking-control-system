import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { vehicleService, parkingService } from '../../services/api';
import './ParkingForms.css';

const VehicleEntry = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: buscar/crear, 2: confirmar
  const [plateNumber, setPlateNumber] = useState('');
  const [vehicle, setVehicle] = useState(null);
  const [vehicleTypes, setVehicleTypes] = useState([]);
  const [newVehicle, setNewVehicle] = useState({
    plateNumber: '',
    vehicleTypeId: '',
    ownerName: '',
    ownerPhone: '',
  });
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadVehicleTypes();
  }, []);

  const loadVehicleTypes = async () => {
    try {
      const response = await vehicleService.getTypes();
      setVehicleTypes(response.data.types);
      if (response.data.types.length > 0) {
        setNewVehicle(prev => ({ ...prev, vehicleTypeId: response.data.types[0].id }));
      }
    } catch (error) {
      console.error('Error al cargar tipos:', error);
    }
  };

  const handleSearchVehicle = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await vehicleService.getByPlate(plateNumber.toUpperCase());
      setVehicle(response.data.vehicle);
      setStep(2);
    } catch (error) {
      if (error.response?.status === 404) {
        // Vehículo no existe, preparar para crear uno nuevo
        setNewVehicle(prev => ({ ...prev, plateNumber: plateNumber.toUpperCase() }));
        setVehicle(null);
        setStep(2);
      } else {
        setError('Error al buscar vehículo');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCreateVehicle = async () => {
    try {
      const response = await vehicleService.create(newVehicle);
      return response.data.vehicle;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error al crear vehículo');
    }
  };

  const handleRegisterEntry = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let vehicleToUse = vehicle;

      // Si el vehículo no existe, crearlo primero
      if (!vehicleToUse) {
        vehicleToUse = await handleCreateVehicle();
      }

      // Registrar entrada
      const response = await parkingService.registerEntry(vehicleToUse.id, notes);
      
      setSuccess(`✅ Entrada registrada para ${vehicleToUse.plate_number || vehicleToUse.plateNumber}`);
      
      setTimeout(() => {
        navigate('/active');
      }, 2000);
    } catch (error) {
      setError(error.message || error.response?.data?.error || 'Error al registrar entrada');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setStep(1);
    setVehicle(null);
    setError('');
    setSuccess('');
  };

  return (
    <div className="parking-container">
      <div className="parking-card">
        <div className="parking-header">
          <button onClick={() => navigate('/')} className="btn-back">
            ← Volver
          </button>
          <h2>➕ Registrar Entrada</h2>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {step === 1 && (
          <form onSubmit={handleSearchVehicle} className="parking-form">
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
              <small>Ingresa la placa del vehículo</small>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Buscando...' : 'Buscar Vehículo'}
            </button>
          </form>
        )}

        {step === 2 && (
          <div>
            {vehicle ? (
              <div className="vehicle-info">
                <h3>✅ Vehículo Encontrado</h3>
                <div className="info-grid">
                  <div className="info-item">
                    <strong>Placa:</strong>
                    <span>{vehicle.plate_number}</span>
                  </div>
                  <div className="info-item">
                    <strong>Tipo:</strong>
                    <span>{vehicle.vehicle_type_name}</span>
                  </div>
                  <div className="info-item">
                    <strong>Tarifa:</strong>
                    <span>${vehicle.hourly_rate}/hora</span>
                  </div>
                  {vehicle.owner_name && (
                    <div className="info-item">
                      <strong>Propietario:</strong>
                      <span>{vehicle.owner_name}</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="new-vehicle-form">
                <h3>🆕 Vehículo No Registrado</h3>
                <p>Completa los datos para registrar el vehículo</p>

                <div className="form-group">
                  <label>Placa</label>
                  <input
                    type="text"
                    value={newVehicle.plateNumber}
                    disabled
                    style={{ background: '#f5f5f5' }}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="vehicleType">Tipo de Vehículo</label>
                  <select
                    id="vehicleType"
                    value={newVehicle.vehicleTypeId}
                    onChange={(e) => setNewVehicle({ ...newVehicle, vehicleTypeId: parseInt(e.target.value) })}
                    required
                  >
                    {vehicleTypes.map(type => (
                      <option key={type.id} value={type.id}>
                        {type.name} - ${type.hourly_rate}/hora
                        {type.is_exempt && ' (GRATIS)'}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="ownerName">Nombre del Propietario (Opcional)</label>
                  <input
                    type="text"
                    id="ownerName"
                    value={newVehicle.ownerName}
                    onChange={(e) => setNewVehicle({ ...newVehicle, ownerName: e.target.value })}
                    placeholder="Juan Pérez"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="ownerPhone">Teléfono (Opcional)</label>
                  <input
                    type="tel"
                    id="ownerPhone"
                    value={newVehicle.ownerPhone}
                    onChange={(e) => setNewVehicle({ ...newVehicle, ownerPhone: e.target.value })}
                    placeholder="555-1234"
                  />
                </div>
              </div>
            )}

            <form onSubmit={handleRegisterEntry} className="parking-form">
              <div className="form-group">
                <label htmlFor="notes">Notas (Opcional)</label>
                <textarea
                  id="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Observaciones adicionales..."
                  rows="3"
                />
              </div>

              <div className="button-group">
                <button type="button" onClick={handleBack} className="btn-secondary">
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? 'Registrando...' : '✅ Registrar Entrada'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default VehicleEntry;