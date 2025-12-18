# Public Grievance Management System - Backend

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Configuration**
   - The `.env` file is already configured with MongoDB connection
   - MongoDB URI: `mongodb+srv://arohikate241433_db_user:PO7q5Pv33IzY0qek@cluster0.n7btfgh.mongodb.net/public_grievance_db`

3. **Start Development Server**
   ```bash
   npm run dev
   ```

## API Endpoints

### Grievance Management
- `POST /api/grievances` - Submit new grievance
- `GET /api/grievances` - List all grievances (sorted by latest)
- `GET /api/grievances/:id` - Get single grievance details
- `PATCH /api/grievances/:id/status` - Update grievance status

### Dashboard Analytics
- `GET /api/grievances/summary` - Get dashboard summary counts
- `GET /api/grievances/analytics/category` - Grievances grouped by category
- `GET /api/grievances/analytics/ward` - Grievances grouped by ward
- `GET /api/grievances/analytics/high-urgency` - High urgency grievances by ward

### Heatmap Data
- `GET /api/grievances/heatmap` - Get heatmap data with optional filters
  - Query params: `category`, `ward`, `timeRange` (7, 14, 30 days)

## Database Schema

The system uses MongoDB with a flexible schema. Each grievance document contains:

```javascript
{
  grievanceId: String (optional),
  title: String,
  description: String,
  category: String,
  urgency: String,
  area: String,
  location: {
    type: "Point",
    coordinates: [longitude, latitude]
  },
  status: String (default: "pending"),
  createdAt: Date (auto-generated)
}
```

## Features Implemented

✅ MongoDB connection with flexible schema
✅ Automatic `createdAt` timestamp on submission
✅ Real-time dashboard summary counts
✅ Grievance status updates
✅ MongoDB aggregation pipelines for analytics
✅ Heatmap data with dynamic filters
✅ Geospatial indexing for location data