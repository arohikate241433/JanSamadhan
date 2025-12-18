const mongoose = require('mongoose');
require('dotenv').config();

const Grievance = require('./models/Grievance');

async function debugFields() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const grievance = await Grievance.findOne();
    console.log('Raw grievance document:');
    console.log(JSON.stringify(grievance, null, 2));

    await mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error);
  }
}

debugFields();