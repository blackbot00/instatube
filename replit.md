# Overview

InstaTube BH is a full-stack web application that allows users to download content from YouTube and Instagram in multiple formats (MP4, MP3, thumbnails). The application supports both authenticated users with unlimited downloads and guest users with limited downloads (3 per session). It features a modern React frontend with TypeScript, a Node.js/Express backend, and PostgreSQL database with Drizzle ORM. The application includes admin functionality for user management and analytics, session-based authentication through Replit Auth, and a responsive UI built with shadcn/ui components and Tailwind CSS.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **React 18** with TypeScript for type safety and modern development
- **Vite** as the build tool and development server for fast hot module replacement
- **Wouter** for lightweight client-side routing instead of React Router
- **TanStack Query** for server state management, caching, and API interactions
- **shadcn/ui** component library built on Radix UI primitives for accessible, customizable components
- **Tailwind CSS** for utility-first styling with CSS variables for theming
- **React Hook Form** with Zod resolvers for form validation and type safety

## Backend Architecture
- **Express.js** server with TypeScript for API endpoints and middleware
- **Session-based authentication** using Replit Auth with OpenID Connect
- **RESTful API design** with structured error handling and request logging
- **Modular route organization** separating auth, downloads, and admin endpoints
- **Storage abstraction layer** with interface-based design for database operations
- **Guest session management** for tracking anonymous user download limits

## Database Design
- **PostgreSQL** as the primary database with connection pooling via Neon
- **Drizzle ORM** with TypeScript for type-safe database operations and migrations
- **Session storage table** for Express session management (required for Replit Auth)
- **User management** with role-based access control (user/admin roles)
- **Download tracking** with support for both authenticated and guest users
- **Admin logging** for tracking administrative actions and system events

## Authentication & Authorization
- **Replit Auth integration** using OpenID Connect for seamless authentication
- **Session-based authentication** with secure HTTP-only cookies
- **Role-based access control** distinguishing between regular users and administrators
- **Guest user support** with session tracking and download limitations
- **Automatic user provisioning** from Replit authentication claims

## State Management & Data Flow
- **TanStack Query** for server state with automatic caching and background refetching
- **React Context** for theme management (light/dark mode)
- **Custom hooks** for authentication state and common UI patterns
- **Optimistic updates** for better user experience during API operations

## UI/UX Architecture
- **Responsive design** with mobile-first approach using Tailwind breakpoints
- **Dark/light theme support** with CSS variables and class-based theme switching
- **Toast notifications** for user feedback using Radix UI primitives
- **Loading states and error boundaries** for better user experience
- **Accessible components** built on Radix UI primitives with proper ARIA attributes

# External Dependencies

## Database & ORM
- **Neon Database** - Serverless PostgreSQL database with connection pooling
- **Drizzle ORM** - TypeScript-first ORM with type-safe queries and migrations
- **connect-pg-simple** - PostgreSQL session store for Express sessions

## Authentication
- **Replit Auth** - OpenID Connect authentication provider
- **Passport.js** with openid-client strategy for authentication flow
- **Express Session** for session management with PostgreSQL storage

## Frontend Libraries
- **React Query** - Server state management and data fetching
- **Radix UI** - Accessible UI component primitives
- **shadcn/ui** - Pre-built component library with Tailwind styling
- **React Hook Form** - Form handling with validation
- **Zod** - Runtime type validation and schema definition
- **date-fns** - Date manipulation and formatting utilities

## Development Tools
- **Vite** - Build tool and development server with HMR
- **TypeScript** - Static type checking and enhanced developer experience
- **Tailwind CSS** - Utility-first CSS framework
- **ESBuild** - Fast JavaScript bundler for production builds
- **tsx** - TypeScript execution for development server

## Utility Libraries
- **nanoid** - URL-safe unique ID generation
- **memoizee** - Function memoization for performance optimization
- **class-variance-authority** - Utility for creating component variants
- **clsx** - Conditional className utility for dynamic styling