import mongoose from 'mongoose';
import dotenv from 'dotenv';
dotenv.config();

// The predicted SRV URI
const PASSWORD = 'Anish123456789';
const DB_USER = '24211a05l8_db_user';
const SRV_URI = `mongodb+srv://${DB_USER}:${PASSWORD}@2morfp3.mongodb.net/gogreen?retryWrites=true&w=majority`;

console.log('Testing SRV connection...');

mongoose.connect(SRV_URI, { 
    serverSelectionTimeoutMS: 15000
})
  .then(() => {
    console.log('SUCCESS: Connected via SRV');
    process.exit(0);
  })
  .catch(err => {
    console.error('FAILURE: SRV connection failed');
    console.error('Error:', err.message);
    process.exit(1);
  });
