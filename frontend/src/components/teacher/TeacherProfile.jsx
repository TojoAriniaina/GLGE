import { useState, useEffect } from 'react';
import { Camera, Edit2, Save, X } from 'lucide-react';

export default function TeacherProfile() {
  // Récupérer l'utilisateur depuis localStorage
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [teacher, setTeacher] = useState({
    teacherId: '',
    phone: '',
    subjects: [],
    specialization: '',
    department: '',
    office: '',
    bio: '',
    profilePicture: null
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);

  // Charger le profil depuis localStorage au démarrage
  useEffect(() => {
    const savedProfile = localStorage.getItem('teacherProfile');
    if (savedProfile) {
      const profile = JSON.parse(savedProfile);
      setTeacher(profile);
      setImagePreview(profile.profilePicture);
    } else {
      // Profil par défaut
      setTeacher({
        teacherId: `T${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
        phone: '',
        subjects: [],
        specialization: '',
        department: '',
        office: '',
        bio: '',
        profilePicture: null
      });
    }
  }, []);

  // Gérer l'upload d'image
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setTeacher(prev => ({ ...prev, profilePicture: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Gérer les changements de champs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setTeacher(prev => ({ ...prev, [name]: value }));
  };

  // Gérer les matières (séparées par virgule)
  const handleSubjectsChange = (e) => {
    const subjectsString = e.target.value;
    const subjectsArray = subjectsString.split(',').map(s => s.trim()).filter(s => s);
    setTeacher(prev => ({ ...prev, subjects: subjectsArray }));
  };

  // Sauvegarder le profil
  const handleSave = () => {
    setLoading(true);
    
    // Simuler une sauvegarde (en réalité, tu ferais un appel API ici)
    setTimeout(() => {
      localStorage.setItem('teacherProfile', JSON.stringify(teacher));
      setIsEditing(false);
      setLoading(false);
      alert('✅ Profil sauvegardé avec succès !');
    }, 500);
  };

  // Annuler les modifications
  const handleCancel = () => {
    const savedProfile = localStorage.getItem('teacherProfile');
    if (savedProfile) {
      const profile = JSON.parse(savedProfile);
      setTeacher(profile);
      setImagePreview(profile.profilePicture);
    }
    setIsEditing(false);
  };

  if (!user) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <p>Veuillez vous connecter pour voir votre profil</p>
      </div>
    );
  }

  return (
    <div style={{
      padding: '30px',
      maxWidth: '1200px',
      margin: '0 auto',
      fontFamily: 'Arial, sans-serif'
    }}>
      {/* Bouton Modifier/Annuler */}
      <div style={{ textAlign: 'right', marginBottom: '20px' }}>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            style={{
              padding: '12px 24px',
              background: '#667eea',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: 'bold',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px'
            }}
          >
            <Edit2 size={18} />
            Modifier le profil
          </button>
        ) : (
          <div style={{ display: 'inline-flex', gap: '10px' }}>
            <button
              onClick={handleSave}
              disabled={loading}
              style={{
                padding: '12px 24px',
                background: '#51cf66',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '16px',
                fontWeight: 'bold',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <Save size={18} />
              {loading ? 'Sauvegarde...' : 'Sauvegarder'}
            </button>
            <button
              onClick={handleCancel}
              disabled={loading}
              style={{
                padding: '12px 24px',
                background: '#ff6b6b',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '16px',
                fontWeight: 'bold',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <X size={18} />
              Annuler
            </button>
          </div>
        )}
      </div>

      {/* Header avec photo */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        borderRadius: '12px',
        padding: '40px',
        color: 'white',
        marginBottom: '30px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '30px',
          flexWrap: 'wrap'
        }}>
          {/* Photo de profil */}
          <div style={{ position: 'relative' }}>
            {imagePreview ? (
              <img
                src={imagePreview}
                alt="Photo de profil"
                style={{
                  width: '120px',
                  height: '120px',
                  borderRadius: '50%',
                  border: '4px solid white',
                  objectFit: 'cover'
                }}
              />
            ) : (
              <div style={{
                width: '120px',
                height: '120px',
                borderRadius: '50%',
                background: 'rgba(255,255,255,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '50px',
                border: '4px solid white'
              }}>
                👨‍🏫
              </div>
            )}
            
            {/* Bouton upload image */}
            {isEditing && (
              <label style={{
                position: 'absolute',
                bottom: '0',
                right: '0',
                background: '#667eea',
                borderRadius: '50%',
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                border: '3px solid white',
                boxShadow: '0 2px 8px rgba(0,0,0,0.2)'
              }}>
                <Camera size={20} color="white" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  style={{ display: 'none' }}
                />
              </label>
            )}
          </div>

          <div style={{ flex: 1 }}>
            <h1 style={{ margin: '0 0 10px 0', fontSize: '32px', fontWeight: 'bold' }}>
              {user.firstName} {user.lastName}
            </h1>
            <p style={{ margin: '5px 0', fontSize: '18px', opacity: 0.9 }}>
              👔 Enseignant
            </p>
            <p style={{ margin: '5px 0', fontSize: '16px', opacity: 0.8 }}>
              📧 {user.email}
            </p>
            <p style={{ margin: '5px 0', fontSize: '16px', opacity: 0.8 }}>
              🆔 {teacher.teacherId}
            </p>
          </div>
        </div>
      </div>

      {/* Informations personnelles */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '30px',
        marginBottom: '20px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{
          margin: '0 0 25px 0',
          fontSize: '22px',
          color: '#333',
          borderBottom: '2px solid #667eea',
          paddingBottom: '10px'
        }}>
          📋 Informations Personnelles
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '20px'
        }}>
          <FormField
            label="Téléphone"
            name="phone"
            value={teacher.phone}
            onChange={handleChange}
            isEditing={isEditing}
            placeholder="0123456789"
          />
        </div>
      </div>

      {/* Informations professionnelles */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '30px',
        marginBottom: '20px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{
          margin: '0 0 25px 0',
          fontSize: '22px',
          color: '#333',
          borderBottom: '2px solid #667eea',
          paddingBottom: '10px'
        }}>
          💼 Informations Professionnelles
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
          gap: '20px'
        }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <FormField
              label="Matières enseignées (séparées par des virgules)"
              name="subjects"
              value={teacher.subjects.join(', ')}
              onChange={handleSubjectsChange}
              isEditing={isEditing}
              placeholder="Mathématiques, Physique, Chimie"
            />
          </div>
          <FormField
            label="Spécialisation"
            name="specialization"
            value={teacher.specialization}
            onChange={handleChange}
            isEditing={isEditing}
            placeholder="Ex: Mathématiques appliquées"
          />
          <FormField
            label="Département"
            name="department"
            value={teacher.department}
            onChange={handleChange}
            isEditing={isEditing}
            placeholder="Ex: Sciences"
          />
          <FormField
            label="Bureau"
            name="office"
            value={teacher.office}
            onChange={handleChange}
            isEditing={isEditing}
            placeholder="Ex: B201"
          />
        </div>
      </div>

      {/* Biographie */}
      <div style={{
        background: 'white',
        borderRadius: '12px',
        padding: '30px',
        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{
          margin: '0 0 20px 0',
          fontSize: '22px',
          color: '#333',
          borderBottom: '2px solid #667eea',
          paddingBottom: '10px'
        }}>
          📝 Biographie
        </h2>
        {isEditing ? (
          <textarea
            name="bio"
            value={teacher.bio}
            onChange={handleChange}
            placeholder="Parlez de votre parcours, vos passions d'enseignement..."
            style={{
              width: '100%',
              minHeight: '150px',
              padding: '15px',
              border: '2px solid #e9ecef',
              borderRadius: '8px',
              fontSize: '14px',
              fontFamily: 'Arial, sans-serif',
              resize: 'vertical',
              boxSizing: 'border-box'
            }}
          />
        ) : (
          <p style={{ margin: 0, color: '#555', lineHeight: '1.6' }}>
            {teacher.bio || 'Aucune biographie renseignée'}
          </p>
        )}
      </div>
    </div>
  );
}

// Composant pour les champs de formulaire
function FormField({ label, name, value, onChange, isEditing, placeholder }) {
  return (
    <div style={{
      padding: '15px',
      background: '#f8f9fa',
      borderRadius: '8px',
      border: '1px solid #e9ecef'
    }}>
      <label style={{
        display: 'block',
        fontSize: '12px',
        color: '#666',
        marginBottom: '8px',
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
      }}>
        {label}
      </label>
      {isEditing ? (
        <input
          type="text"
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          style={{
            width: '100%',
            padding: '10px',
            border: '2px solid #e9ecef',
            borderRadius: '5px',
            fontSize: '14px',
            boxSizing: 'border-box'
          }}
        />
      ) : (
        <div style={{
          fontSize: '16px',
          color: '#333',
          fontWeight: '500'
        }}>
          {value || 'Non spécifié'}
        </div>
      )}
    </div>
  );
}