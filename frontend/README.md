# InternConnect - Automated Internship Portal

A centralized web-based platform designed to connect students, companies, and colleges through a skill-based matching system.

## Features

- **Student Portal**: Browse internships, apply with one click, track applications
- **Skill-based Matching**: Get personalized internship recommendations
- **Multi-step Profile Setup**: Create detailed academic and skill profiles
- **Application Tracking**: Monitor application status and current stage
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Project Structure

```
PICT_HACKATHON_TPO_PORTAL/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── common/          # Reusable components
│   │   ├── auth/            # Authentication components
│   │   ├── student/         # Student-specific components
│   │   ├── company/         # Company components (coming soon)
│   │   └── admin/           # Admin components (coming soon)
│   ├── data/
│   │   └── mockData.js      # Mock data for development
│   ├── App.jsx              # Main application component
│   ├── index.jsx            # Entry point
│   └── index.css            # Global styles
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:3000`

### Build for Production

```bash
npm run build
```

## Technologies Used

- **React 18**: UI library
- **Vite**: Build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **Framer Motion**: Animation library
- **Lucide React**: Icon library

## Current Status

This is a static prototype with:
- ✅ Complete Student Portal UI
- ✅ Login & Profile Setup Flow
- ✅ Browse Internships
- ✅ Application Tracking
- ✅ Profile Management
- 🚧 Company Portal (placeholder)
- 🚧 Admin Portal (placeholder)

## Future Enhancements

- Backend API integration
- Real-time notifications
- Advanced filtering and search
- Company and Admin portals
- Resume parser
- Analytics dashboard
