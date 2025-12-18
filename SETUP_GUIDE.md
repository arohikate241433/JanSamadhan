# Public Grievance Management System - Complete Setup Guide

## 🎯 System Overview

A full-stack civic-tech platform for managing public grievances with real-time analytics, geospatial visualization, and live heatmap tracking.

### Tech Stack
- **Frontend**: React + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **Backend**: Node.js + Express + MongoDB + Mongoose
- **Mapping**: Leaflet.js + leaflet.heat
- **Database**: MongoDB Atlas (Cloud)

---

## 📦 Installation

### 1. Install Frontend Dependencies
```bash
npm install
```

### 2. Install Backend Dependencies
```bash
cd backend
npm install
cd ..
```

---

## 🚀 Running the Application

### Option 1: Using the Startup Script (Recommended)
```bash
start-dev.bat
```
This will start both frontend and backend servers automatically.

### Option 2: Manual Start

**Terminal 1 - Backend Server:**
```bash
cd backend
npm run dev
```
Backend runs on: `http://localhost:5000`

**Terminal 2 - Frontend Server:**
```bash
npm run dev
```
Frontend runs on: `http://localhost:8080`

---

## 🗄️ Database Configuration

### MongoDB Connection
- **Database**: `public_grievance_db`
- **Collection**: `grievances`
- **Connection**: Already configured in `backend/.env`

### Grievance Schema
```javascript
{
  grievanceId: String (optional),
  title: String,
  description: String,
  category: String,  // water, roads, garbage, electricity, public-safety
  urgency: String,   // low, medium, high
  area: String,
  location: {
    type: "Point",
    coordinates: [longitude, latitude]  // GeoJSON format
  },
  status: String,    // pending, in-progress, resolved
  createdAt: Date    // Auto-generated
}
```

---

## 🔑 User Roles & Authentication

### Public User
- **Email**: Any email
- **Role**: `public`
- **Access**: Grievance submission form

### Authority User
- **Email**: Any email
- **Role**: `authority`
- **Access**: Dashboard with analytics, heatmap, and grievance management

---

## 🗺️ Heatmap Features

### Live Grievance Heatmap
- **Technology**: Leaflet.js with OpenStreetMap tiles
- **Plugin**: leaflet.heat for density visualization
- **Default Center**: Indore (22.7196, 75.8577) or average of grievances

### Urgency-Based Heat Intensity
| Urgency | Weight | Color |
|---------|--------|-------|
| High    | 1.0    | Red   |
| Medium  | 0.6    | Orange|
| Low     | 0.3    | Blue  |

### Dynamic Filters
The heatmap updates automatically when:
- Category filter changes
- Location/Ward filter changes
- Time range filter changes (7, 14, 30 days)

### Auto-Refresh
- Heatmap data refreshes every 30 seconds
- No page reload required
- Smooth layer transitions

---

## 📡 API Endpoints

### Grievance Management
```
POST   /api/grievances              - Submit new grievance
GET    /api/grievances              - List all grievances (sorted by latest)
GET    /api/grievances/:id          - Get single grievance details
PATCH  /api/grievances/:id/status   - Update grievance status
```

### Dashboard Analytics
```
GET    /api/grievances/summary              - Summary counts (total, high urgency, pending, resolved)
GET    /api/grievances/analytics/category   - Grievances grouped by category
GET    /api/grievances/analytics/ward       - Grievances grouped by ward
GET    /api/grievances/analytics/high-urgency - High urgency by ward
```

### Heatmap Data
```
GET    /api/grievances/heatmap?category=water&ward=Sector12&timeRange=7
```

---

## 🎨 Frontend Features

### Public User Interface
- ✅ Grievance submission form
- ✅ Auto-location detection (GPS)
- ✅ Manual coordinate entry
- ✅ Category selection (Water, Roads, Garbage, Electricity, Public Safety)
- ✅ Urgency level (Low, Medium, High)
- ✅ Form validation
- ✅ Success confirmation

### Authority Dashboard
- ✅ Summary statistics cards
- ✅ Real-time grievance count
- ✅ High urgency alerts
- ✅ Pending/Resolved tracking
- ✅ Interactive filters (Category, Location, Time Range)
- ✅ Pie chart - Grievances by Category
- ✅ Bar chart - Grievances by Location
- ✅ **Live Leaflet Heatmap** with urgency-based intensity
- ✅ Grievance table with status updates
- ✅ Detail view dialog
- ✅ Status management (Pending → In Progress → Resolved)

---

## 🔧 Development Notes

### Vite Proxy Configuration
The frontend uses a proxy to forward API requests to the backend:
```typescript
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:5000',
      changeOrigin: true,
    },
  },
}
```

### Leaflet Integration
- Leaflet CSS is imported in `src/index.css`
- Default marker icons are fixed using CDN URLs
- Heatmap layer is dynamically updated on filter changes
- Map center adjusts based on grievance locations

### MongoDB Geospatial Indexing
The `location` field uses a `2dsphere` index for efficient geospatial queries.

---

## 📊 Testing the System

### 1. Submit a Grievance (Public User)
1. Login with role: `public`
2. Fill out the grievance form
3. Allow location access or enter coordinates manually
4. Submit the form
5. Verify in MongoDB Compass that the grievance appears in the `grievances` collection

### 2. View Dashboard (Authority)
1. Login with role: `authority`
2. Check summary cards update with real data
3. Apply filters (Category, Location, Time Range)
4. Verify charts update dynamically
5. **Check Live Heatmap** - grievances should appear as heat clusters
6. High urgency grievances should show as red/hot areas
7. Click on grievance IDs to view details
8. Update status and verify changes reflect immediately

### 3. Verify Heatmap Functionality
1. Submit multiple grievances with different urgencies
2. Check that high urgency grievances appear darker/redder
3. Apply category filter - heatmap should update
4. Apply time range filter - older grievances should disappear
5. Verify auto-refresh every 30 seconds

---

## 🐛 Troubleshooting

### Backend won't start
- Check if MongoDB URI is correct in `backend/.env`
- Ensure port 5000 is not in use
- Run `npm install` in the backend directory

### Frontend won't start
- Ensure port 8080 is not in use
- Run `npm install` in the root directory
- Clear Vite cache: `rm -rf node_modules/.vite`

### Heatmap not showing
- Check browser console for errors
- Verify grievances have valid latitude/longitude
- Ensure Leaflet CSS is loaded
- Check that grievances array is not empty

### API requests failing
- Verify backend is running on port 5000
- Check Vite proxy configuration
- Open browser DevTools → Network tab to inspect requests

---

## 🎯 Production Deployment

### Environment Variables
Create production `.env` file:
```
MONGODB_URI=your_production_mongodb_uri
PORT=5000
NODE_ENV=production
```

### Build Frontend
```bash
npm run build
```

### Deploy Backend
```bash
cd backend
npm start
```

### Recommended Hosting
- **Frontend**: Vercel, Netlify, AWS S3 + CloudFront
- **Backend**: AWS EC2, Heroku, Railway, Render
- **Database**: MongoDB Atlas (already configured)

---

## 📝 Key Implementation Details

### ✅ Completed Tasks

1. **Backend MongoDB Integration**
   - Flexible schema with Mongoose
   - Automatic `createdAt` timestamp
   - GeoJSON location format
   - 2dsphere geospatial indexing

2. **Grievance Submission**
   - POST endpoint with validation
   - Auto-status assignment (pending)
   - Real-time database insertion

3. **Dashboard Summary**
   - MongoDB aggregation for counts
   - Real-time statistics

4. **Grievance List**
   - Sorted by latest first
   - Full CRUD operations

5. **Status Updates**
   - PATCH endpoint
   - Immediate dashboard refresh

6. **Analytics APIs**
   - Category aggregation
   - Ward-based grouping
   - High urgency clustering

7. **Heatmap with Filters**
   - Dynamic query building
   - Time range filtering
   - Category and ward filtering

8. **Leaflet Heatmap Visualization**
   - Real-time heat layer rendering
   - Urgency-based weight calculation
   - Auto-refresh every 30 seconds
   - Filter synchronization
   - Responsive design

---

## 🎉 Success Criteria

✅ User-submitted grievances appear in MongoDB Compass immediately
✅ Authority dashboard reflects live MongoDB data
✅ Summary counts update in real-time
✅ Charts respond to filter changes
✅ **Leaflet heatmap visualizes grievance density**
✅ **High urgency areas appear darker/redder**
✅ **Heatmap updates when filters change**
✅ Status updates reflect immediately
✅ No mock or demo data used
✅ Production-ready civic-tech system

---

## 📞 Support

For issues or questions:
1. Check MongoDB connection in `backend/.env`
2. Verify both servers are running
3. Check browser console for errors
4. Inspect Network tab for API failures

---

**System Status**: ✅ Fully Operational
**Last Updated**: 2024
**Version**: 1.0.0