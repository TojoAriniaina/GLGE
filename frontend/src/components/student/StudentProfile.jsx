import { useState, useEffect } from 'react';
import { useUser } from '../../contexts/UserContext';
import { fetchAPI } from '../../services/api';

export default function StudentProfile() {
  const { user } = useUser();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    address: {
      street: '',
      city: '',
      postalCode: '',
      country: ''
    },
    emergencyContact: {
      name: '',
      phone: '',
      relationship: ''
    }
  });
  const [profilePicture, setProfilePicture] = useState(null);
  const [profilePicturePreview, setProfilePicturePreview] = useState('');

  useEffect(() => {
    loadStudentProfile();
  }, [user]);

  const loadStudentProfile = async () => {
    try {
      setLoading(true);
      const data = await fetchAPI(`/students/user/${user._id}`);
      setStudent(data);
      setFormData({
        firstName: data.user.firstName,
        lastName: data.user.lastName,
        email: data.user.email,
        phone: data.phone || '',
        dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth).toISOString().split('T')[0] : '',
        address: {
          street: data.address?.street || '',
          city: data.address?.city || '',
          postalCode: data.address?.postalCode || '',
          country: data.address?.country || ''
        },
        emergencyContact: {
          name: data.emergencyContact?.name || '',
          phone: data.emergencyContact?.phone || '',
          relationship: data.emergencyContact?.relationship || ''
        }
      });
      if (data.profilePicture) {
        setProfilePicturePreview(data.profilePicture);
      }
    } catch (err) {
      setError('Erreur chargement profil');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const handleProfilePictureChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePicture(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfilePicturePreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const updateData = new FormData();

      // Add form data
      updateData.append('firstName', formData.firstName);
      updateData.append('lastName', formData.lastName);
      updateData.append('email', formData.email);
      updateData.append('phone', formData.phone);
      updateData.append('dateOfBirth', formData.dateOfBirth);
      updateData.append('address[street]', formData.address.street);
      updateData.append('address[city]', formData.address.city);
      updateData.append('address[postalCode]', formData.address.postalCode);
      updateData.append('address[country]', formData.address.country);
      updateData.append('emergencyContact[name]', formData.emergencyContact.name);
      updateData.append('emergencyContact[phone]', formData.emergencyContact.phone);
      updateData.append('emergencyContact[relationship]', formData.emergencyContact.relationship);

      // Add profile picture if selected
      if (profilePicture) {
        updateData.append('profilePicture', profilePicture);
      }

      const result = await fetchAPI(`/students/${student._id}`, {
        method: 'PUT',
        body: updateData
      });

      setStudent(result.student);
      setSuccess('Profil mis à jour avec succès');
      setEditing(false);
    } catch (err) {
      setError(err.message || 'Erreur mise à jour profil');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '20px' }}>Chargement du profil...</div>;
  }

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h2>Mon Profil</h2>
        {!editing && (
          <button
            onClick={() => setEditing(true)}
            style={{
              padding: '10px 20px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer'
            }}
          >
            Modifier Profil
          </button>
        )}
      </div>

      {error && <div style={{ color: 'red', marginBottom: '20px', padding: '10px', backgroundColor: '#f8d7da', borderRadius: '5px' }}>{error}</div>}
      {success && <div style={{ color: 'green', marginBottom: '20px', padding: '10px', backgroundColor: '#d4edda', borderRadius: '5px' }}>{success}</div>}

      <form onSubmit={handleSubmit}>
        {/* Profile Picture Section */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{
            width: '150px',
            height: '150px',
            borderRadius: '50%',
            backgroundColor: '#f8f9fa',
            margin: '0 auto 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            border: '3px solid #dee2e6'
          }}>
            {profilePicturePreview ? (
              <img
                src={profilePicturePreview}
                alt="Photo de profil"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <span style={{ fontSize: '48px', color: '#6c757d' }}>👤</span>
            )}
          </div>
          {editing && (
            <div>
              <input
                type="file"
                accept="image/*"
                onChange={handleProfilePictureChange}
                style={{ display: 'block', margin: '0 auto' }}
              />
              <small style={{ color: '#6c757d' }}>Formats acceptés: JPG, PNG, GIF. Taille max: 5MB</small>
            </div>
          )}
        </div>

        {/* Personal Information */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '30px' }}>
          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Prénom</label>
            <input
              type="text"
              name="firstName"
              value={formData.firstName}
              onChange={handleInputChange}
              disabled={!editing}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #dee2e6',
                borderRadius: '5px',
                backgroundColor: editing ? 'white' : '#f8f9fa'
              }}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Nom</label>
            <input
              type="text"
              name="lastName"
              value={formData.lastName}
              onChange={handleInputChange}
              disabled={!editing}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #dee2e6',
                borderRadius: '5px',
                backgroundColor: editing ? 'white' : '#f8f9fa'
              }}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              disabled={!editing}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #dee2e6',
                borderRadius: '5px',
                backgroundColor: editing ? 'white' : '#f8f9fa'
              }}
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Téléphone</label>
            <input
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              disabled={!editing}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #dee2e6',
                borderRadius: '5px',
                backgroundColor: editing ? 'white' : '#f8f9fa'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Date de naissance</label>
            <input
              type="date"
              name="dateOfBirth"
              value={formData.dateOfBirth}
              onChange={handleInputChange}
              disabled={!editing}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #dee2e6',
                borderRadius: '5px',
                backgroundColor: editing ? 'white' : '#f8f9fa'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>Classe</label>
            <input
              type="text"
              value={student?.class || ''}
              disabled
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #dee2e6',
                borderRadius: '5px',
                backgroundColor: '#f8f9fa'
              }}
            />
          </div>
        </div>

        {/* Address Section */}
        <div style={{ marginBottom: '30px' }}>
          <h3 style={{ marginBottom: '15px', color: '#495057' }}>Adresse</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '15px' }}>
            <input
              type="text"
              name="address.street"
              placeholder="Rue"
              value={formData.address.street}
              onChange={handleInputChange}
              disabled={!editing}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #dee2e6',
                borderRadius: '5px',
                backgroundColor: editing ? 'white' : '#f8f9fa'
              }}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '15px' }}>
              <input
                type="text"
                name="address.city"
                placeholder="Ville"
                value={formData.address.city}
                onChange={handleInputChange}
                disabled={!editing}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #dee2e6',
                  borderRadius: '5px',
                  backgroundColor: editing ? 'white' : '#f8f9fa'
                }}
              />
              <input
                type="text"
                name="address.postalCode"
                placeholder="Code postal"
                value={formData.address.postalCode}
                onChange={handleInputChange}
                disabled={!editing}
                style={{
                  width: '100%',
                  padding: '10px',
                  border: '1px solid #dee2e6',
                  borderRadius: '5px',
                  backgroundColor: editing ? 'white' : '#f8f9fa'
                }}
              />
            </div>

            <input
              type="text"
              name="address.country"
              placeholder="Pays"
              value={formData.address.country}
              onChange={handleInputChange}
              disabled={!editing}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #dee2e6',
                borderRadius: '5px',
                backgroundColor: editing ? 'white' : '#f8f9fa'
              }}
            />
          </div>
        </div>

        {/* Emergency Contact Section */}
        <div style={{ marginBottom: '30px' }}>
          <h3 style={{ marginBottom: '15px', color: '#495057' }}>Contact d'urgence</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <input
              type="text"
              name="emergencyContact.name"
              placeholder="Nom complet"
              value={formData.emergencyContact.name}
              onChange={handleInputChange}
              disabled={!editing}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #dee2e6',
                borderRadius: '5px',
                backgroundColor: editing ? 'white' : '#f8f9fa'
              }}
            />
            <input
              type="tel"
              name="emergencyContact.phone"
              placeholder="Téléphone"
              value={formData.emergencyContact.phone}
              onChange={handleInputChange}
              disabled={!editing}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #dee2e6',
                borderRadius: '5px',
                backgroundColor: editing ? 'white' : '#f8f9fa'
              }}
            />
            <input
              type="text"
              name="emergencyContact.relationship"
              placeholder="Lien de parenté"
              value={formData.emergencyContact.relationship}
              onChange={handleInputChange}
              disabled={!editing}
              style={{
                width: '100%',
                padding: '10px',
                border: '1px solid #dee2e6',
                borderRadius: '5px',
                backgroundColor: editing ? 'white' : '#f8f9fa',
                gridColumn: 'span 2'
              }}
            />
          </div>
        </div>

        {/* Action Buttons */}
        {editing && (
          <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => {
                setEditing(false);
                loadStudentProfile(); // Reset form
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
              type="submit"
              disabled={saving}
              style={{
                padding: '10px 20px',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer'
              }}
            >
              {saving ? 'Sauvegarde...' : 'Sauvegarder'}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
