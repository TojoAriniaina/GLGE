const mongoose = require('mongoose');
const BookCategory = require('../models/BookCategory');
require('dotenv').config();

const seedBookCategories = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/student-management-system';
    await mongoose.connect(mongoUri);

    const categories = [
      { name: 'Informatique', description: 'Livres sur l\'informatique et la programmation' },
      { name: 'Mathématiques', description: 'Livres de mathématiques' },
      { name: 'Physique', description: 'Livres de physique' },
      { name: 'Chimie', description: 'Livres de chimie' },
      { name: 'Biologie', description: 'Livres de biologie' },
      { name: 'Littérature', description: 'Livres de littérature' },
      { name: 'Histoire', description: 'Livres d\'histoire' },
      { name: 'Autre', description: 'Autres catégories' }
    ];

    console.log('🌱 Création des catégories de livres...\n');

    for (const categoryData of categories) {
      const existingCategory = await BookCategory.findOne({ name: categoryData.name });

      if (!existingCategory) {
        const category = new BookCategory(categoryData);
        await category.save();
        console.log(`✅ Catégorie créée: ${categoryData.name}`);
      } else {
        console.log(`⚠️ Catégorie existe déjà: ${categoryData.name}`);
      }
    }

    console.log('\n🌱 Seeding catégories terminé');
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur seeding catégories:', error);
    process.exit(1);
  }
};

seedBookCategories();
