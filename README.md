# Afterlife - Bereavement Guide Platform

## Project Overview
A comprehensive bereavement guide platform designed to help individuals navigate the complex process of managing affairs after the loss of a loved one. Provides region-specific legal guidance, funeral planning assistance, estate management tools, and emotional support resources across English-speaking countries.

## Tech Stack
- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL + Drizzle ORM
- **Styling**: Tailwind CSS + Shadcn/UI
- **Authentication**: Currently Replit Auth (needs replacement)
- **Payments**: Stripe integration
- **Email**: Resend API

## Features
- 🌍 **Multi-Regional Support**: 77 regions with localized content
- ⚖️ **Legal Compliance**: Region-specific legal requirements and checklists
- 📋 **Task Management**: Comprehensive task system with 1,227+ tasks
- 👥 **Family Collaboration**: Multi-user family member system
- 📄 **Document Management**: Cloud storage integration and OCR scanning
- 💳 **Donation System**: Stripe payment integration
- 📧 **Email Notifications**: Family invitations and updates
- 🎨 **Accessible Design**: Sage green color palette, mobile-first responsive

## Quick Start (After Migration)

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables** (see DEPLOYMENT_GUIDE.md):
   ```env
   DATABASE_URL=your_postgresql_url
   STRIPE_SECRET_KEY=your_stripe_key
   RESEND_API_KEY=your_resend_key
   SESSION_SECRET=random_secret_string
   ```

3. **Initialize database**:
   ```bash
   npm run db:push
   ```

4. **Run development server**:
   ```bash
   npm run dev
   ```

## Migration Instructions
See `DEPLOYMENT_GUIDE.md` for complete platform migration instructions.

## Database Schema
The app uses 8+ PostgreSQL tables including:
- Users and authentication
- Regional task management
- Family collaboration system
- Document storage and OCR
- Payment and donation tracking
- Support resources directory

## Authentication Replacement Required
Current Replit Auth must be replaced with:
- NextAuth.js (recommended)
- Auth0
- Supabase Auth
- Custom JWT implementation

## File Structure
```
afterlife-export/
├── client/           # React frontend
├── server/           # Express.js backend
├── shared/           # Shared TypeScript schemas
├── package.json      # Dependencies
├── README.md         # This file
├── DEPLOYMENT_GUIDE.md     # Migration guide
└── EXPORT_CHECKLIST.md    # Export checklist
```

## Support
This is a complete, production-ready application with comprehensive features. The migration guides provide step-by-step instructions for deploying to modern hosting platforms.

---
*Exported from Replit - Ready for platform migration*