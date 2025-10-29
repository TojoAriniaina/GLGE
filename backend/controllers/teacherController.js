const Teacher = require('../models/Teacher');
const User = require('../models/User');
const path = require('path');

// Get all teachers
exports.getAllTeachers = async (req, res) => {
  try {
    const teachers = await Teacher.find()
      .populate('user', 'firstName lastName email')
      .sort({ createdAt: -1 });

    res.json(teachers);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération enseignants', error: error.message });
  }
};

// Get teacher by ID
exports.getTeacherById = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id)
      .populate('user', 'firstName lastName email role');

    if (!teacher) {
      return res.status(404).json({ message: 'Enseignant non trouvé' });
    }

    res.json(teacher);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération enseignant', error: error.message });
  }
};

// Get teacher by user ID
exports.getTeacherByUserId = async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ user: req.params.userId })
      .populate('user', 'firstName lastName email role');

    if (!teacher) {
      return res.status(404).json({ message: 'Enseignant non trouvé' });
    }

    res.json(teacher);
  } catch (error) {
    res.status(500).json({ message: 'Erreur récupération enseignant', error: error.message });
  }
};

// Create new teacher
exports.createTeacher = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      teacherId,
      subjects,
      specialization,
      department,
      phone,
      office,
      address,
      emergencyContact,
      qualifications
    } = req.body;

    // Check if user email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email déjà utilisé' });
    }

    // Check if teacher ID already exists
    const existingTeacher = await Teacher.findOne({ teacherId });
    if (existingTeacher) {
      return res.status(400).json({ message: 'Numéro enseignant déjà utilisé' });
    }

    // Create user first
    const user = new User({
      firstName,
      lastName,
      email,
      password,
      role: 'teacher'
    });
    await user.save();

    // Create teacher profile
    const teacher = new Teacher({
      user: user._id,
      teacherId,
      subjects,
      specialization,
      department,
      phone,
      office,
      address,
      emergencyContact,
      qualifications
    });
    await teacher.save();

    res.status(201).json({
      message: 'Enseignant créé avec succès',
      teacher: {
        ...teacher.toObject(),
        user: { firstName: user.firstName, lastName: user.lastName, email: user.email }
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur création enseignant', error: error.message });
  }
};

// Update teacher
exports.updateTeacher = async (req, res) => {
  try {
    const updateData = req.body;

    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) {
      return res.status(404).json({ message: 'Enseignant non trouvé' });
    }

    // Handle profile picture upload
    if (req.files && req.files.profilePicture) {
      const file = req.files.profilePicture;
      const filename = `${Date.now()}_${file.name}`;
      const uploadPath = path.join(__dirname, '../../uploads', filename);
      await file.mv(uploadPath);
      updateData.profilePicture = `/uploads/${filename}`;
    }

    // Update user information
    if (updateData.firstName || updateData.lastName || updateData.email) {
      const user = await User.findById(teacher.user);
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

    // Check if teacher ID is being changed and if it's already used
    if (updateData.teacherId && updateData.teacherId !== teacher.teacherId) {
      const existingTeacher = await Teacher.findOne({ teacherId: updateData.teacherId });
      if (existingTeacher) {
        return res.status(400).json({ message: 'Numéro enseignant déjà utilisé' });
      }
      teacher.teacherId = updateData.teacherId;
    }

    // Update teacher information
    const teacherFields = ['subjects', 'specialization', 'department', 'phone', 'office', 'address', 'emergencyContact', 'qualifications', 'status', 'profilePicture', 'bio'];
    teacherFields.forEach(field => {
      if (updateData[field] !== undefined) {
        teacher[field] = updateData[field];
      }
    });

    await teacher.save();

    const updatedTeacher = await Teacher.findById(req.params.id)
      .populate('user', 'firstName lastName email');

    res.json({
      message: 'Enseignant mis à jour avec succès',
      teacher: updatedTeacher
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur mise à jour enseignant', error: error.message });
  }
};

// Delete teacher
exports.deleteTeacher = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) {
      return res.status(404).json({ message: 'Enseignant non trouvé' });
    }

    // Delete associated user
    await User.findByIdAndDelete(teacher.user);

    // Delete teacher
    await Teacher.findByIdAndDelete(req.params.id);

    res.json({ message: 'Enseignant supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur suppression enseignant', error: error.message });
  }
};

// Upload document for teacher
exports.uploadDocument = async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) {
      return res.status(404).json({ message: 'Enseignant non trouvé' });
    }

    const { name, url } = req.body;

    teacher.documents.push({
      name,
      url,
      uploadDate: new Date()
    });

    await teacher.save();

    res.json({
      message: 'Document ajouté avec succès',
      teacher
    });
  } catch (error) {
    res.status(500).json({ message: 'Erreur ajout document', error: error.message });
  }
};
