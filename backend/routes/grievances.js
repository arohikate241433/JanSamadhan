const express = require('express');
const Grievance = require('../models/Grievance');
const router = express.Router();

// POST /api/grievances - Submit new grievance
router.post('/', async (req, res) => {
  try {
    const { title, category, urgency, area, latitude, longitude } = req.body;
    
    const grievance = new Grievance({
      title,
      description: title,
      category,
      urgency,
      area,
      location: {
        type: 'Point',
        coordinates: [parseFloat(longitude), parseFloat(latitude)]
      },
      status: 'pending',
      createdAt: new Date()
    });

    await grievance.save();
    res.status(201).json({ success: true, grievance });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/grievances/summary - Dashboard summary counts
router.get('/summary', async (req, res) => {
  try {
    const [totalGrievances, highUrgency, pending, resolved] = await Promise.all([
      Grievance.countDocuments(),
      Grievance.countDocuments({ urgency: 'high' }),
      Grievance.countDocuments({ status: 'pending' }),
      Grievance.countDocuments({ status: 'resolved' })
    ]);

    res.json({
      total: totalGrievances,
      highUrgency,
      pending,
      resolved
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/grievances/analytics/category - Grievances by category
router.get('/analytics/category', async (req, res) => {
  try {
    const categoryData = await Grievance.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $project: { name: '$_id', value: '$count', _id: 0 } }
    ]);
    res.json(categoryData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/grievances/analytics/ward - Grievances by ward
router.get('/analytics/ward', async (req, res) => {
  try {
    const wardData = await Grievance.aggregate([
      { $project: { ward: { $arrayElemAt: [{ $split: ['$area', ','] }, 0] } } },
      { $group: { _id: '$ward', count: { $sum: 1 } } },
      { $project: { name: '$_id', value: '$count', _id: 0 } }
    ]);
    res.json(wardData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/grievances/analytics/high-urgency - High urgency by ward
router.get('/analytics/high-urgency', async (req, res) => {
  try {
    const highUrgencyData = await Grievance.aggregate([
      { $match: { urgency: 'high' } },
      { $project: { ward: { $arrayElemAt: [{ $split: ['$area', ','] }, 0] } } },
      { $group: { _id: '$ward', count: { $sum: 1 } } },
      { $project: { name: '$_id', value: '$count', _id: 0 } }
    ]);
    res.json(highUrgencyData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/grievances/heatmap - Heatmap data with filters
router.get('/heatmap', async (req, res) => {
  try {
    const { category, ward, timeRange } = req.query;
    let matchStage = {};

    if (category && category !== 'all') {
      matchStage.category = category;
    }

    if (ward && ward !== 'all') {
      matchStage.area = new RegExp(`^${ward}`, 'i');
    }

    if (timeRange && timeRange !== 'all') {
      const days = parseInt(timeRange);
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);
      matchStage.createdAt = { $gte: cutoffDate };
    }

    const heatmapData = await Grievance.aggregate([
      { $match: matchStage },
      {
        $group: {
          _id: {
            lat: { $arrayElemAt: ['$location.coordinates', 1] },
            lng: { $arrayElemAt: ['$location.coordinates', 0] }
          },
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          latitude: '$_id.lat',
          longitude: '$_id.lng',
          count: 1,
          _id: 0
        }
      }
    ]);

    res.json(heatmapData);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/grievances - List all grievances
router.get('/', async (req, res) => {
  try {
    const grievances = await Grievance.find()
      .sort({ createdAt: -1 })
      .select('_id category urgency status location createdAt area title description');
    
    const formattedGrievances = grievances.map(g => {
      const formatted = {
        id: g._id.toString(),
        title: g.description || g.title || 'No description',
        category: g.category,
        urgency: g.urgency?.toLowerCase() || 'medium', // Ensure lowercase
        area: g.area,
        latitude: g.location?.coordinates?.[1],
        longitude: g.location?.coordinates?.[0],
        status: g.status,
        createdAt: g.createdAt.toISOString()
      };
      
      // Debug log for first few grievances
      if (grievances.indexOf(g) < 3) {
        console.log(`Grievance ${g._id}: location=${JSON.stringify(g.location)}, lat=${formatted.latitude}, lng=${formatted.longitude}, urgency=${formatted.urgency}`);
      }
      
      return formatted;
    });

    console.log(`Returning ${formattedGrievances.length} grievances`);
    res.json(formattedGrievances);
  } catch (error) {
    console.error('Error fetching grievances:', error);
    res.status(500).json({ error: error.message });
  }
});

// GET /api/grievances/:id - Get single grievance details
router.get('/:id', async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id);
    if (!grievance) {
      return res.status(404).json({ error: 'Grievance not found' });
    }

    res.json({
      id: grievance._id.toString(),
      title: grievance.description || grievance.title || 'No description',
      description: grievance.description || grievance.title || 'No description',
      category: grievance.category,
      urgency: grievance.urgency?.toLowerCase() || 'medium',
      area: grievance.area,
      location: grievance.location,
      status: grievance.status,
      createdAt: grievance.createdAt.toISOString()
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// PATCH /api/grievances/:id/status - Update grievance status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;
    
    console.log(`Updating grievance ${id} status to: ${status}`);
    
    const grievance = await Grievance.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!grievance) {
      console.log(`Grievance ${id} not found`);
      return res.status(404).json({ error: 'Grievance not found' });
    }

    console.log(`Successfully updated grievance ${id} to status: ${grievance.status}`);
    res.json({ success: true, grievance });
  } catch (error) {
    console.error('Error updating grievance status:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;