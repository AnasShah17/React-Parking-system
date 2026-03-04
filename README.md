# ParkEase - Parking Management System

A modern parking management system built with React, TypeScript, and Redux Toolkit.

## Project Overview

ParkEase is a comprehensive parking management solution that allows users to:
- Book parking slots online
- Manage parking areas and slots
- Track booking history
- Receive real-time notifications
- Admin dashboard for parking management

## Technologies Used

- **Frontend**: React 18 with TypeScript
- **State Management**: Redux Toolkit
- **Form Handling**: React Hook Form with Zod validation
- **UI Components**: shadcn/ui with Tailwind CSS
- **Real-time Communication**: Socket.io
- **HTTP Client**: Axios with interceptors
- **Build Tool**: Vite
- **Styling**: Tailwind CSS

## Features

### User Features
- User registration and authentication
- OTP verification for email confirmation
- Browse parking areas and available slots
- Book parking slots with time selection
- View booking history
- Real-time notifications
- Feedback system

### Admin Features
- Admin authentication
- Dashboard with statistics
- Manage parking areas
- Manage parking slots
- View and manage bookings
- User management
- System notifications

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Environment Variables

Create a `.env` file in the root directory:

```env
# API Configuration
VITE_API_BASE_URL=http://localhost/Pms/backend/public/api

# Socket Configuration
VITE_SOCKET_URL=http://localhost:3000

# Environment
VITE_NODE_ENV=development
```

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── forms/         # Form components
│   ├── layouts/       # Layout components
│   ├── providers/     # Context providers
│   └── ui/           # shadcn/ui components
├── contexts/          # React contexts
├── hooks/             # Custom React hooks
├── lib/               # Utility functions and API
├── pages/             # Page components
├── services/          # External services (socket, etc.)
├── store/             # Redux store configuration
│   └── slices/       # Redux slices
└── types/             # TypeScript type definitions
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run build:dev` - Build for development
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
- `npm run test` - Run tests
- `npm run test:watch` - Run tests in watch mode

## Key Features Implementation

### Form Validation
- Uses React Hook Form with Zod schemas
- Type-safe form validation
- Real-time validation feedback
- Comprehensive error handling

### State Management
- Redux Toolkit for global state
- Async thunks for API calls
- Optimistic updates
- Error handling and loading states

### Real-time Features
- Socket.io integration
- Live notifications
- Booking updates
- Slot status changes

### Error Handling
- Global error interceptors
- User-friendly error messages
- Validation before API calls
- Proper error propagation

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
