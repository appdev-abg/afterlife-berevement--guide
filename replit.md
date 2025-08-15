# Afterlife - Bereavement Guide

## Overview
Afterlife is a comprehensive bereavement guide platform designed to help individuals navigate the complex process of managing affairs after the loss of a loved one. It provides region-specific legal guidance, funeral planning assistance, estate management tools, and emotional support resources across English-speaking countries. The platform aims to be a vital resource, streamlining a challenging period with accessible, structured support.

## User Preferences
Preferred communication style: Simple, everyday language.
Color palette: Sage green tones using #9abab4 (light sage), #79968e (medium sage), #597168 (deep sage), #48574f (forest green), #373d35 (dark pine) throughout the application.

## Recent Changes
- **Authentication System Completely Rebuilt** - Redesigned entire authentication flow to eliminate all cookie-related conflicts. Implemented robust session-only authentication system that will never have login/logout issues. Removed problematic logout cookies and simplified to clean session management. Users can now freely login and logout without any interference or conflicts (August 15, 2025)
- **Security Vulnerabilities Fixed** - Successfully resolved all high-severity security vulnerabilities by removing unused html-pdf-node dependency. Eliminated vulnerabilities in cheerio, css-select, extract-css, inline-css, list-stylesheets, lodash.pick, nth-check, and style-data packages. Updated Vite and Drizzle Kit to latest secure versions. Zero high-severity vulnerabilities remain (August 14, 2025)
- **Task Section Layout Optimized** - Made all task section buttons equal width and distribution with perfect 2x2 grid layout. Applied consistent flex layout, equal wrapper containers, and proper spacing for balanced appearance across Legal, Funeral, Estate, and Universal sections (August 14, 2025)
- **ModernStatsCard Color System Restored** - Reverted stats cards to use original dynamic color system while maintaining sage green palette integration. Cards now properly display different colors based on their color prop for visual variety (August 14, 2025)
- **Sage Green Color Palette Implementation Complete** - Successfully implemented user-specified sage green color palette throughout entire application (#9abab4, #79968e, #597168, #48574f, #373d35). Updated CSS variables, Tailwind config, gradient backgrounds, button styles, and all UI components to use light sage, medium sage, deep sage, forest green, and dark pine color scheme (August 14, 2025)
- **PDF Download System Complete** - Successfully implemented reliable PDF generation using PDFKit library, eliminating Chrome/browser dependencies. Legal Checklist now generates professional PDF documents with checkboxes, completion status, formatted content, and legal disclaimers. Replaced Puppeteer with pure JavaScript solution for Replit environment compatibility (August 14, 2025)
- **Legal Checklist Feature Complete** - Created comprehensive Legal Checklist with region-specific legal requirement lists and PDF download functionality. Includes 77 regions with country-specific requirements (US: IRS/SSA, UK: HMRC/Probate, Canada: CRA/CPP, etc.), interactive progress tracking, professional PDF generation, and integration into dashboard Quick Actions with supportive tooltips (August 14, 2025)
- **Comprehensive Supportive Tooltip System Complete** - Implemented platform-wide tooltip system with gentle, empathetic guidance across all major sections. Added SupportiveTooltip component with 20+ compassionate messages for task sections, dashboard features, and user guidance. Reorganized dashboard layout with task sections positioned left of Quick Actions in 2:1 grid ratio for better workflow (August 14, 2025)
- **Donation System Updated - Stripe Only** - Removed PayPal payment option and ensured all donations are processed exclusively through Stripe. Apple Pay and Google Pay remain available but are clearly marked as processed via Stripe. Updated cloud storage provider links to direct login pages (August 13, 2025)
- **Comprehensive Regional Task Population Complete** - Successfully populated all 77 regions with 1,227 legally required and generic tasks. Each region now has 18-22 comprehensive tasks including universal legal requirements (death certificates, tax filings, probate), region-specific laws for US, UK, Canada, Australia, New Zealand, and Ireland, plus helpful guidance tasks (August 13, 2025)
- **Regional Task Management System** - Created automated task population system with country-specific legal requirements and universal tasks across all English-speaking jurisdictions
- **Dashboard Region Display Fixed** - Region names now show full formatted display (e.g., "United Kingdom - Wales" instead of truncated "United")
- **Onboarding Database Schema Resolved** - Fixed user_onboarding table creation and storage method compatibility issues
- **Email Domain Updated** - Changed all support email addresses from `support@afterlifeapp.com` to `support@afterlife-guide.com` for consistency with custom domain (August 13, 2025)
- **Email Integration Complete** - Successfully integrated Resend API for family member invitations with custom domain `afterlife-guide.com` (August 10, 2025)
- **Email Templates Created** - Added professional HTML and text email templates with Afterlife branding and personalized inviter names
- **Domain Verification** - Configured custom domain `afterlife-guide.com` in Resend for sending emails to any recipient
- **Email Status Tracking** - Added `emailSent` field to invitation responses indicating successful email delivery
- Fixed critical application startup issues including authentication system and missing components (August 10, 2025)
- Resolved req.isAuthenticated() error by implementing proper mock authentication middleware for development environment
- Created missing ResponsiveIndicator component to fix frontend compilation errors
- Fixed storage interface type mismatches and method signature conflicts
- Added missing getFamilyActivity method to storage interface for family collaboration features
- Removed "Begin Your Journey" button from landing page as requested by user
- Successfully tested session authentication - family invite functionality now working properly
- All API endpoints (family members, family activity, tasks) now authenticate correctly in development mode
- Removed duplicate "Your Documents" and "Donations" buttons from dashboard header and welcome section for cleaner layout
- Enhanced Google Drive and OneDrive login buttons to open actual authentication pages in new windows
- Fixed critical task update validation issues by adding automatic date transformation in backend API (August 9, 2025)
- All task sections (Legal, Funeral, Estate, Universal) remain collapsible and closed by default
- Cleaned up landing page trust indicators for more authentic presentation

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript (Vite build tool)
- **UI Components**: Shadcn/ui built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables
- **State Management**: TanStack Query (React Query) for server state
- **Routing**: Wouter for client-side routing
- **Forms**: React Hook Form with Zod validation
- **UI/UX Design Patterns**: Mobile-first responsive design, Radix UI for accessibility, custom sage, soft blue, and coral color palettes, and animated loading skeletons for improved UX.

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Authentication**: Replit Auth with OpenID Connect, session-based management
- **File Uploads**: Uppy for client-side uploads, integrated with Google Cloud Storage
- **API Design**: RESTful endpoints with consistent error handling

### Database Design
- **Primary Database**: PostgreSQL (Neon)
- **Key Tables**: Users, regions, task categories, tasks (user and default), donations, user documents, OCR processed documents, support resources, family collaboration, and task assignments/comments.

### Authentication & Authorization
- **Primary Auth**: Replit's OIDC implementation with automatic user provisioning.
- **Session Storage**: PostgreSQL-backed sessions.
- **Object-Level Security**: Custom ACL for document access control.
- **Region-Based Access**: Content filtered by user's selected region.

### Regional Content System
- **Multi-Country Support**: Covers Australia, Canada, Ireland, New Zealand, UK, and US, with state/province level granularity.
- **Dynamic Content**: Default tasks and resources loaded based on user's region.
- **Comprehensive Task Coverage**: All 77 regions populated with 18-22 tasks each, including legally required actions (death certificates, social security notifications, tax filings, probate applications) and helpful guidance specific to each country's legal requirements.

### Task Management System
- **Categorization**: Tasks are grouped into Legal Affairs, Funeral Planning, Estate Management, Emotional Support, After-Funeral Practicalities, and Universal Life Management.
- **Region-Specific & Universal Tasks**: Auto-loaded based on user region or applicable universally. Comprehensive coverage with 1,227+ tasks across all regions.
- **Legal Compliance**: Each region includes legally required tasks specific to local jurisdiction (US: IRS forms, Social Security; UK: HMRC, probate; Canada: CRA, CPP; Australia: ATO, Centrelink; etc.).
- **Tracking**: Status (not started, in progress, completed) and priority levels (high, medium, low).
- **Automated Population**: Regional task population system ensures all jurisdictions have comprehensive, legally accurate guidance.

### Document Management & Cloud Storage
- **Cloud Storage Integration**: Direct OAuth login for Google Drive, Dropbox, OneDrive, and iCloud Drive (read-only access).
- **Features**: Recent document viewing, file type recognition, connection management, and secure access.
- **Document Scanner**: AI-powered OCR for extracting structured data from documents (e.g., death certificates, wills).
- **Interface**: Drag-and-drop file upload.
- **Storage**: Secure document storage with access control and metadata management.

### Payment Integration
- **Gateways**: Stripe (cards, Apple Pay, Google Pay) and PayPal for donations.
- **Features**: Custom amount input, multi-payment options, and infrastructure for potential subscriptions.

### File Storage & Management
- **Storage Backend**: Google Cloud Storage via Replit's sidecar authentication.
- **Interface**: Uppy dashboard for drag-and-drop.
- **Access Control**: Custom ACL policies for stored objects.

### Regional Support Network
- **Interactive Visualizer**: Mapping of regional support resources.
- **Directory**: Verified listings of grief counselors, legal aid, and support services.
- **Filtering**: Dynamic filtering by user's selected region.

## External Dependencies

### Core Infrastructure
- **Database**: Neon PostgreSQL.
- **Authentication**: Replit OIDC service.
- **File Storage**: Google Cloud Storage.
- **Hosting**: Replit's integrated platform.

### Payment Processing
- **Stripe**: Payment processing via React Stripe.js.
- **PayPal**: Integrated for donations.

### Development Tools
- **Build System**: Vite.
- **Database Migrations**: Drizzle Kit.
- **Type Checking**: TypeScript.

### Third-Party UI Libraries
- **Components**: Radix UI.
- **Icons**: Lucide React.
- **File Uploads**: Uppy core with plugins.
- **Drag and Drop**: @dnd-kit.
- **OCR**: Tesseract.js for client-side processing.

### Runtime Environment
- **Node.js**: ES modules.
- **Environment Variables**: Replit's secrets system.
- **Session Storage**: Connect-pg-simple.