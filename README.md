# Plateforme Éducative

Une plateforme éducative moderne avec gestion des utilisateurs et bibliothèque.

## 🚀 Fonctionnalités

- **Authentification multi-rôles** : Étudiants, enseignants, administrateurs
- **Gestion de bibliothèque** : Livres, emprunts, réservations
- **Gestion des notes et emplois du temps**
- **Interface responsive**

## 🛠️ Technologies

- **Frontend** : React 18, React Router, CSS3
- **Backend** : Node.js, Express, MongoDB
- **Authentification** : JWT
- **Upload de fichiers** : Support pour les couvertures de livres

## 📋 Prérequis

- **Node.js** (version 16+)
- **MongoDB** (local ou Atlas)
- **npm**

## 🚀 Installation (Windows)

### 1. Clonage
```bash
git clone <url-du-repository>
cd student-management-system
```

### 2. Backend
```bash
cd backend
npm install
# Créer un fichier .env avec MONGODB_URI
npm run seed  # Alimenter la base de données
npm run dev   # Lancer le serveur (port 5000)
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev   # Lancer le serveur (port 3000)
```

## 👥 Comptes de Test

| Email | Mot de passe | Rôle |
|-------|-------------|------|
| student1@example.com | password123 | Étudiant |
| teacher1@example.com | password123 | Enseignant |
| admin@example.com | password123 | Administrateur |

## 🧪 Tests Postman

**URL de base** : `http://localhost:5000/api`

### Authentification
```http
POST /auth/login
{
  "email": "student1@example.com",
  "password": "password123"
}
```

### Gestion des Livres

#### Lister tous les livres
```http
GET /books
```

#### Ajouter un livre (Admin/Teacher)
```http
POST /books
Authorization: Bearer <token>
{
  "title": "Titre du livre",
  "author": "Auteur",
  "isbn": "1234567890",
  "category": "Science",
  "description": "Description",
  "totalCopies": 5
}
```

#### Emprunter un livre
```http
POST /borrowing
Authorization: Bearer <token>
{
  "bookId": "book_id",
  "returnDate": "2024-02-01"
}
```

#### Retourner un livre
```http
PUT /borrowing/:borrowingId/return
Authorization: Bearer <token>
```

#### Mes emprunts
```http
GET /borrowing/user/me
Authorization: Bearer <token>
```

### Gestion des Notes (Enseignants)

#### Ajouter une note
```http
POST /grades
Authorization: Bearer <token>
{
  "studentId": "student_id",
  "subject": "Mathématiques",
  "grade": 85,
  "comment": "Bon travail"
}
```

### Gestion des Emplois du Temps

#### Voir l'emploi du temps
```http
GET /schedules
```

## 🔧 Scripts

```bash
# Backend
npm run dev          # Serveur de développement
npm run seed         # Alimenter la DB
npm run seed:grades  # Notes d'exemple
npm run seed:schedules # EDT d'exemple

# Frontend
npm run dev          # Serveur React
npm run build        # Build production
```

## 🐛 Dépannage

1. **Erreur MongoDB** : Vérifier la connexion dans `.env`
2. **Erreur CORS** : Vérifier les origines dans `server.js`
3. **Erreur token** : Vérifier l'expiration du JWT




