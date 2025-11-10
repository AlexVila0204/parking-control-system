import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { parkingService } from '../../services/api';
import { formatDate, formatCurrency } from '../../utils/formatters';
import './ParkingTables.css';

const History = () => {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all'); // all, completed, active

  useEffect(() => {
    loadHistory();
  }, [filter]);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const response = await parkingService.getHistory(100);
      
      let filteredRecords = response.data.records;
      if (filter !== 'all') {
        filteredRecords = filteredRecords.filter(r => r.status === filter);
      }
      
      setRecords(filteredRecords);
      setError('');
    } catch (error) {
      setError('Error al cargar historial');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      completed: { text: 'Completado', class: 'badge-success' },
      active: { text: 'Activo', class: 'badge-info' },
      cancelled: { text: 'Cancelado', class: 'badge-danger' },
    };
    const badge = badges[status] || { text: status, class: 'badge-default' };
    return <span className={`badge ${badge.class}`}>{badge.text}</span>;
  };

  if (loading && records.length === 0) {
    return (
      <div className="parking-container">
        <div className="parking-card">
          <p>Cargando historial...</p>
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
          <h2>📋 Historial de Estacionamiento</h2>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="filters">
          <button 
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            Todos
          </button>
          <button 
            className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            Completados
          </button>
          <button 
            className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            Activos
          </button>
        </div>

        {records.length === 0 ? (
          <div className="empty-state">
            <p>No hay registros en el historial</p>
          </div>
        ) : (
          <>
            <div className="table-info">
              <p><strong>{records.length}</strong> registro(s) encontrado(s)</p>
            </div>

            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Placa</th>
                    <th>Tipo</th>
                    <th>Entrada</th>
                    <th>Salida</th>
                    <th>Horas</th>
                    <th>Monto</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((record) => (
                    <tr key={record.id}>
                      <td>{record.id}</td>
                      <td><strong>{record.plate_number}</strong></td>
                      <td>{record.vehicle_type}</td>
                      <td>{formatDate(record.entry_time)}</td>
                      <td>{record.exit_time ? formatDate(record.exit_time) : '-'}</td>
                      <td className="highlight">{record.hours_charged || '-'}</td>
                      <td className="amount">
                        {record.total_amount !== null ? formatCurrency(record.total_amount) : '-'}
                      </td>
                      <td>{getStatusBadge(record.status)}</td>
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

export default History;