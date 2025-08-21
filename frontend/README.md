# Accommodation Finder Frontend

A React-based frontend for the Accommodation Finder Web Application with modern UI and responsive design.

## Features

- 🎨 Modern UI with Tailwind CSS
- 📱 Responsive design for all devices
- 🔐 Authentication with JWT
- 👥 Role-based access control
- 🏠 Property browsing and search
- ⭐ Review and rating system
- 📊 User dashboards

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm start
   ```

3. **Build for production:**
   ```bash
   npm run build
   ```

## Tech Stack

- **React 18** - UI library
- **React Router** - Client-side routing
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client
- **React Icons** - Icon library
- **React Hot Toast** - Toast notifications

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Navbar.js       # Navigation component
│   ├── Footer.js       # Footer component
│   └── PropertyCard.js # Property display card
├── pages/              # Page components
│   ├── Home.js         # Landing page
│   ├── Login.js        # Login page
│   ├── Register.js     # Registration page
│   ├── TenantDashboard.js
│   ├── OwnerDashboard.js
│   └── ...
├── contexts/           # React contexts
│   └── AuthContext.js  # Authentication context
├── utils/              # Utility functions
├── App.js              # Main app component
└── index.js            # Entry point
```

## Key Features

### Authentication
- User registration with role selection
- System-generated credentials
- JWT-based authentication
- Protected routes

### Property Management
- Property browsing with filters
- Property details view
- Add/edit properties (owners)
- Image upload support

### Reviews & Ratings
- Submit property reviews
- View review history
- Rating system

### Responsive Design
- Mobile-first approach
- Tablet and desktop optimized
- Modern UI components

## API Integration

The frontend communicates with the backend API running on `http://localhost:5000`. Make sure the backend server is running before starting the frontend.

## Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

## Environment Variables

The frontend uses a proxy configuration to communicate with the backend. The proxy is configured in `package.json`:

```json
{
  "proxy": "http://localhost:5000"
}
``` 