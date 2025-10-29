const Student = require('../models/Student');
const User = require('../models/User');
const path = require('path');

// Get all students
exports.getAllStudents = async (req, res) => {
  try {
    const students = await Student.find()
      .populate('user', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération étudiants', error: error.message });
  }
};

// Get student by ID
exports.getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id)
      .populate('user', 'firstName lastName email role');

    if (!student) {
      return res.status(404).json({ message: 'Étudiant non trouvé' });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération étudiant', error: error.message });
  }
};

// Get student by user ID
exports.getStudentByUserId = async (req, res) => {
  try {
    const student = await Student.findOne({ user: req.params.userId })
      .populate('user', 'firstName lastName email role');

    if (!student) {
      return res.status(404).json({ message: 'Étudiant non trouvé' });
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération étudiant', error: error.message });
  }
};

// Create new student
exports.createStudent = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      studentId,
      dateOfBirth,
      address,
      phone,
      emergencyContact,
      class: studentClass
    } = req.body;

    // Check if user email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email déjà utilisé' });
    }

    // Check if student ID already exists
    const existingStudent = await Student.findOne({ studentId });
    if (existingStudent) {
      return res.status(400).json({ message: 'Numéro étudiant déjà utilisé' });
    }

    // Create user first
    const user = new User({
      firstName,
      lastName,
      email,
      password,
      role: 'student'
    });
    await user.save();

    // Create student profile
    const student = new Student({
      user: user._id,
      studentId,
      dateOfBirth,
      address,
      phone,
      emergencyContact,
      class: studentClass
    });
    await student.save();

    res.status(201).json({
      message: 'Étudiant créé avec succès',
      student: {
        ...student.toObject(),
        user: { firstName: user.firstName, lastName: user.lastName, email: user.email }
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur création étudiant', error: error.message });
  }
};

// Update student
exports.updateStudent = async (req, res) => {
  try {
    const updateData = req.body;

    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Étudiant non trouvé' });
    }

    // Handle profile picture upload
    if (req.files && req.files.profilePicture) {
      const file = req.files.profilePicture;
      // In a real application, you'd upload to cloud storage (AWS S3, Cloudinary, etc.)
      // For now, we'll just store the filename
      const filename = `${Date.now()}_${file.name}`;
      // Move file to uploads directory
      const uploadPath = path.join(__dirname, '../../uploads', filename);
      await file.mv(uploadPath);
      updateData.profilePicture = `/uploads/${filename}`;
    }

    // Update user information
    if (updateData.firstName || updateData.lastName || updateData.email) {
      const user = await User.findById(student.user);
      if (user) {
        if (updateData.firstName) user.firstName = updateData.firstName;
        if (updateData.lastName) user.lastName = updateData.lastName;
        if (updateData.email && updateData.email !== user.email) {
          const existingUser = await User.findOne({ email: updateData.email });
          if (existingUser) {
            return res.status(400).json({ message: 'Email déjà utilisé' });
          }
          user.email = updateData.email;
        }
        await user.save();
      }
    }

    // Check if student ID is being changed and if it's already used
    if (updateData.studentId && updateData.studentId !== student.studentId) {
      const existingStudent = await Student.findOne({ studentId: updateData.studentId });
      if (existingStudent) {
        return res.status(400).json({ message: 'Numéro étudiant déjà utilisé' });
      }
      student.studentId = updateData.studentId;
    }

    // Update student information
    const studentFields = ['dateOfBirth', 'address', 'phone', 'emergencyContact', 'class', 'status', 'profilePicture'];
    studentFields.forEach(field => {
      if (updateData[field] !== undefined) {
        student[field] = updateData[field];
      }
    });

    await student.save();

    const updatedStudent = await Student.findById(req.params.id)
      .populate('user', 'firstName lastName email');

    res.json({
      message: 'Étudiant mis à jour avec succès',
      student: updatedStudent
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur mise à jour étudiant', error: error.message });
  }
};

// Delete student
exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Étudiant non trouvé' });
    }

    // Delete associated user
    await User.findByIdAndDelete(student.user);

    // Delete student
    await Student.findByIdAndDelete(req.params.id);

    res.json({ message: 'Étudiant supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur suppression étudiant', error: error.message });
  }
};

// Upload document for student
exports.uploadDocument = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Étudiant non trouvé' });
    }

    const { name, url } = req.body;

    student.documents.push({
      name,
      url,
      uploadDate: new Date()
    });

    await student.save();

    res.json({
      message: 'Document ajouté avec succès',
      student
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur ajout document', error: error.message });
  }
};
