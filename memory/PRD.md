# FC Region - Football Team Website PRD

## Project Overview
Modern, responsive football team website for FC Region with Ukrainian language interface.

## Team Branding
- **Name:** FC Region
- **Colors:** White and Blue
- **Language:** Ukrainian

## User Personas
1. **Fans** - View matches, squad, news, gallery
2. **Potential Players** - Submit join applications
3. **Team Admin** - Manage all content via admin panel

## Core Requirements
- Public website with 8 pages
- Protected admin panel
- JWT authentication
- File upload for gallery
- 8v8 lineup visualization

## What's Been Implemented (December 2025)

### Public Pages
- ✅ Home - Hero section with matchday countdown
- ✅ Squad - Player cards grouped by position
- ✅ Player Profile - Bio, stats, photo
- ✅ Matches - Upcoming/Finished tabs
- ✅ Match Details - Lineup on pitch visualization
- ✅ League Table - Full standings
- ✅ Statistics - Team performance metrics
- ✅ News - Articles list and detail
- ✅ Gallery - Photos/Videos with lightbox
- ✅ Join Team - Application form

### Admin Panel (/admin)
- ✅ Login (admin/admin123)
- ✅ Dashboard with stats
- ✅ Players CRUD with photo upload
- ✅ Matches management with lineup selection
- ✅ League table management
- ✅ News management with cover images
- ✅ Gallery management (photos/videos)
- ✅ Applications management

### Technical Stack
- Frontend: React + Tailwind + Framer Motion
- Backend: FastAPI + MongoDB
- Auth: JWT tokens
- Storage: Local file uploads

## Testing Status
- Backend: 100% (20/20 tests)
- Frontend: 90% (minor selector issue)

## Backlog (P1/P2)
- P1: Add sample data for demo
- P1: Live score WebSocket integration
- P2: Player statistics charts
- P2: Social media sharing
- P2: Match notifications
