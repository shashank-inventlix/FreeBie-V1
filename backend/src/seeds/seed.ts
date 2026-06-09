import mongoose from 'mongoose';
import config from '../config/app';
import Product from '../models/Product';
import products from './oversized_tshirts.json';

const seedDB = async () => {
  try {
    console.log('🔌 Connecting to MongoDB for seeding...');
    await mongoose.connect(config.mongoUri);
    console.log('✅ Connected to MongoDB');

    console.log('🗑️  Clearing existing products...');
    await Product.deleteMany({});
    
    console.log(`📦 Inserting ${products.length} products...`);
    await Product.insertMany(products);

    console.log(`✅ Successfully seeded ${products.length} oversized tshirts!`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDB();
