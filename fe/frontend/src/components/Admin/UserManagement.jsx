import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/api';
import './UserManagement.css';

const UserManagement = () => {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    // Verificar que sea admin
    if (currentUser?.role !== 'admin') {
      navigate('/');
      return;
    }
    loadUsers();
  }, [currentUser, navigate]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const response = await userService.getAll();
      setUsers(response.data.users);
      setError('');
    } catch (error) {
      setError('Error al cargar usuarios');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    if (userId === currentUser.id) {
      setError('No puedes bloquear tu propia cuenta');
      return;
    }

    const action = currentStatus ? 'bloquear' : 'activar';
    if (!confirm(`¿Estás seguro de ${action} este usuario?`)) {
      return;
    }

    try {
      await userService.toggleStatus(userId, !currentStatus);
      setSuccess(`Usuario ${action === 'bloquear' ? 'bloqueado' : 'activado'} exitosamente`);
      loadUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.error || `Error al ${action} usuario`);
    }
  };

  const handleDelete = async (userId) => {
    if (userId === currentUser.id) {
      setError('No puedes eliminar tu propia cuenta');
      return;
    }

    if (!confirm('¿Estás seguro de eliminar este usuario? Esta acción no se puede deshacer.')) {
      return;
    }

    try {
      await userService.delete(userId);
      setSuccess('Usuario eliminado exitosamente');
      loadUsers();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      setError(error.response?.data?.error || 'Error al eliminar usuario');
    }
  };

  if (loading) {
    return (
      <div className="parking-container">
        <div className="parking-card">
          <p>Cargando usuarios...</p>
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
          <h2>👥 Gestión de Usuarios</h2>
          <button onClick={() => navigate('/users/create')} className="btn-primary">
            ➕ Nuevo Usuario
          </button>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="table-info">
          <p><strong>{users.length}</strong> usuario(s) registrado(s)</p>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Usuario</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Fecha Creación</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className={!user.is_active ? 'user-inactive' : ''}>
                  <td>{user.id}</td>
                  <td>
                    <strong>{user.username}</strong>
                    {user.id === currentUser.id && <span className="badge badge-info">Tú</span>}
                  </td>
                  <td>{user.email}</td>
                  <td>
                    <span className={`badge ${user.role === 'admin' ? 'badge-admin' : 'badge-user'}`}>
                      {user.role === 'admin' ? 'Admin' : 'Usuario'}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${user.is_active ? 'badge-success' : 'badge-danger'}`}>
                      {user.is_active ? 'Activo' : 'Bloqueado'}
                    </span>
                  </td>
                  <td>{new Date(user.created_at).toLocaleDateString('es-ES')}</td>
                  <td>
                    <div className="action-buttons">
                      {user.id !== currentUser.id && (
                        <>
                          <button
                            onClick={() => handleToggleStatus(user.id, user.is_active)}
                            className={`btn-action ${user.is_active ? 'block' : 'activate'}`}
                            title={user.is_active ? 'Bloquear' : 'Activar'}
                          >
                            {user.is_active ? '🔒' : '✅'}
                          </button>
                          <button
                            onClick={() => handleDelete(user.id)}
                            className="btn-action delete"
                            title="Eliminar"
                          >
                            🗑️
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default UserManagement;