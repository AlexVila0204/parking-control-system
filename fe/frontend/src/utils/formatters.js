
export const formatDate = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleString('es-ES', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};


export const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return '-';
  return `$${parseFloat(amount).toFixed(2)}`;
};


export const calculateElapsed = (entryTime) => {
  const now = new Date();
  const entry = new Date(entryTime);
  const diffMs = now - entry;
  
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  
  return `${hours}h ${minutes}m`;
};