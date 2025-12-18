const mongoose = require('mongoose');
require('dotenv').config();

const Grievance = require('./models/Grievance');

async function testDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Test: Find all grievances
    const grievances = await Grievance.find().limit(3);
    console.log(`Found ${grievances.length} grievances`);
    
    grievances.forEach((g, index) => {
      console.log(`\nGrievance ${index + 1}:`);
      console.log(`  ID: ${g._id}`);
      console.log(`  Title: ${g.title}`);
      console.log(`  Category: ${g.category}`);
      console.log(`  Urgency: ${g.urgency}`);
      console.log(`  Status: ${g.status}`);
      console.log(`  Location: ${JSON.stringify(g.location)}`);
      console.log(`  Coordinates: [${g.location?.coordinates?.[0]}, ${g.location?.coordinates?.[1]}]`);
    });

    // Test: Create a sample grievance if none exist
    if (grievances.length === 0) {
      console.log('\nCreating sample grievance...');
      const sampleGrievance = new Grievance({
        title: 'Test water leakage',
        description: 'Test water leakage',
        category: 'water',
        urgency: 'high',
        area: 'Test Area, Sector 1',
        location: {
          type: 'Point',
          coordinates: [75.8577, 22.7196] // [lng, lat] for Indore
        },
        status: 'pending'
      });
      
      await sampleGrievance.save();
      console.log('Sample grievance created:', sampleGrievance._id);
    }

    await mongoose.disconnect();
    console.log('\nDatabase test completed');
  } catch (error) {
    console.error('Database test failed:', error);
  }
}

testDatabase();