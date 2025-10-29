const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  teacherId: { type: String, required: true, unique: true },
  subjects: [{ type: String, required: true }], // Matières enseignées
  specialization: { type: String }, // Spécialisation
  department: { type: String }, // Département
  hireDate: { type: Date, default: Date.now },
  phone: String,
  office: String, // Bureau
  address: {
    street: String,
    city: String,
    postalCode: String,
    country: String
  },
  emergencyContact: {
    name: String,
    phone: String,
    relationship: String
  },
  qualifications: [{ // Qualifications/diplômes
    degree: String,
    institution: String,
    year: Number
  }],
  status: { type: String, enum: ['active', 'inactive', 'retired'], default: 'active' },
  profilePicture: String, // URL to profile picture
  bio: String, // Biographie courte
  documents: [{
    name: String,
    url: String,
    uploadDate: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

teacherSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Teacher', teacherSchema);
