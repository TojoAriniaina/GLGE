import { useState, useEffect } from 'react';
import { fetchAPI } from '../../services/api';

export default function BorrowingList() {
  const [borrowings, setBorrowings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [selectedBorrowing, setSelectedBorrowing] = useState(null);

  useEffect(() => {
    loadBorrowings();
  }, []);

  const loadBorrowings = async () => {
    try {
      setLoading(true);
      const data = await fetchAPI('/borrowing');
      setBorrowings(data);
    } catch (err) {
      setError('Erreur chargement emprunts');
    } finally {
      setLoading(false);
    }
  };

  const handleReturnBook = async (borrowingId) => {
    try {
      await fetchAPI(`/borrowing/${borrowingId}/return`, {
        method: 'PUT'
      });
      setBorrowings(borrowings.map(b =>
        b._id === borrowingId
          ? { ...b, status: 'returned', returnDate: new Date() }
          : b
      ));
      setShowReturnModal(false);
      setSelectedBorrowing(null);
    } catch (err) {
      setError('Erreur retour livre');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'borrowed': return '#ffc107';
      case 'returned': return '#28a745';
      case 'overdue': return '#dc3545';
      default: return '#6c757d';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'borrowed': return 'Emprunté';
      case 'returned': return 'Retourné';
      case 'overdue': return 'En retard';
      default: return status;
    }
  };

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date() && new Date(dueDate).toDateString() !== new Date().toDateString();
  };

  const filteredBorrowings = borrowings.filter(borrowing => {
    const matchesSearch = !searchTerm ||
      borrowing.user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      borrowing.user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      borrowing.book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      borrowing.book.author.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filterStatus === 'all' || borrowing.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '20px' }}>Chargement des emprunts...</div>;
  }

  return (
    <div style={{ padding: '20px' }}>
      <div style={{ marginBottom: '20px', display: 'flex', gap: '15px', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Rechercher par nom, titre ou auteur..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            padding: '10px',
            border: '1px solid #dee2e6',
            borderRadius: '5px',
            flex: 1,
            maxWidth: '400px'
          }}
        />

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          style={{
            padding: '10px',
            border: '1px solid #dee2e6',
            borderRadius: '5px'
          }}
        >
          <option value="all">Tous les statuts</option>
          <option value="borrowed">Empruntés</option>
          <option value="returned">Retournés</option>
          <option value="overdue">En retard</option>
        </select>
      </div>

      {error && <div style={{ color: 'red', marginBottom: '20px', padding: '10px', backgroundColor: '#f8d7da', borderRadius: '5px' }}>{error}</div>}

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: 'white', borderRadius: '5px', overflow: 'hidden', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8f9fa' }}>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #dee2e6', fontWeight: 'bold' }}>Étudiant</th>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #dee2e6', fontWeight: 'bold' }}>Livre</th>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #dee2e6', fontWeight: 'bold' }}>Auteur</th>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #dee2e6', fontWeight: 'bold' }}>Date d'emprunt</th>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #dee2e6', fontWeight: 'bold' }}>Date d'échéance</th>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #dee2e6', fontWeight: 'bold' }}>Statut</th>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #dee2e6', fontWeight: 'bold' }}>Amende</th>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #dee2e6', fontWeight: 'bold' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredBorrowings.map(borrowing => (
              <tr key={borrowing._id} style={{ borderBottom: '1px solid #dee2e6' }}>
                <td style={{ padding: '12px', border: '1px solid #dee2e6' }}>
                  {borrowing.user.firstName} {borrowing.user.lastName}
                </td>
                <td style={{ padding: '12px', border: '1px solid #dee2e6' }}>{borrowing.book.title}</td>
                <td style={{ padding: '12px', border: '1px solid #dee2e6' }}>{borrowing.book.author}</td>
                <td style={{ padding: '12px', border: '1px solid #dee2e6' }}>
                  {new Date(borrowing.borrowDate).toLocaleDateString('fr-FR')}
                </td>
                <td style={{ padding: '12px', border: '1px solid #dee2e6' }}>
                  {new Date(borrowing.dueDate).toLocaleDateString('fr-FR')}
                </td>
                <td style={{ padding: '12px', border: '1px solid #dee2e6' }}>
                  <span style={{
                    padding: '4px 8px',
                    borderRadius: '4px',
                    color: 'white',
                    backgroundColor: isOverdue(borrowing.dueDate) && borrowing.status === 'borrowed' ? '#dc3545' : getStatusColor(borrowing.status),
                    fontSize: '12px'
                  }}>
                    {isOverdue(borrowing.dueDate) && borrowing.status === 'borrowed' ? 'En retard' : getStatusText(borrowing.status)}
                  </span>
                </td>
                <td style={{ padding: '12px', border: '1px solid #dee2e6' }}>
                  {borrowing.fine > 0 ? `${borrowing.fine}€` : '-'}
                </td>
                <td style={{ padding: '12px', border: '1px solid #dee2e6' }}>
                  {borrowing.status === 'borrowed' && (
                    <button
                      onClick={() => {
                        setSelectedBorrowing(borrowing);
                        setShowReturnModal(true);
                      }}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#28a745',
                        color: 'white',
                        border: 'none',
                        borderRadius: '3px',
                        cursor: 'pointer'
                      }}
                    >
                      Retourner
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredBorrowings.length === 0 && (
        <p style={{ textAlign: 'center', marginTop: '20px' }}>
          {borrowings.length === 0 ? 'Aucun emprunt trouvé.' : 'Aucun emprunt ne correspond aux critères de recherche.'}
        </p>
      )}

      {/* Return Confirmation Modal */}
      {showReturnModal && selectedBorrowing && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '5px',
            maxWidth: '400px',
            width: '90%'
          }}>
            <h3>Confirmer le retour</h3>
            <p>Êtes-vous sûr de vouloir marquer ce livre comme retourné ?</p>
            <div style={{ marginTop: '15px' }}>
              <strong>Livre:</strong> {selectedBorrowing.book.title}<br />
              <strong>Étudiant:</strong> {selectedBorrowing.user.firstName} {selectedBorrowing.user.lastName}<br />
              <strong>Date d'échéance:</strong> {new Date(selectedBorrowing.dueDate).toLocaleDateString('fr-FR')}
            </div>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button
                onClick={() => {
                  setShowReturnModal(false);
                  setSelectedBorrowing(null);
                }}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer'
                }}
              >
                Annuler
              </button>
              <button
                onClick={() => handleReturnBook(selectedBorrowing._id)}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer'
                }}
              >
                Confirmer le retour
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
