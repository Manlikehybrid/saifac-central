# SAIFAC Central

SAIFAC Central is a smart estate and facility access platform designed for SAIFAC-managed properties. It helps residents create visitor access passes, security verify access codes, and management monitor visitor activity and access logs.

## What It Does

- Residents generate visitor access passes.
- Visitors receive access codes from residents.
- Security verifies the code at the gate.
- Management monitors activity.
- Admin manages facilities and access records.

## Core Flow

Resident → Visitor Code → Security Verification → Check-In / Denial → Management Monitoring

## Pages

- `index.html` — public landing page
- `login.html` — role-based login
- `resident.html` — resident pass creation
- `security.html` — gate verification
- `management.html` — management dashboard
- `passes.html` — visitor pass records
- `logs.html` — security activity logs
- `admin.html` — facility/admin control
- `guide.html` — user guide for management/admin
- `404.html` — Netlify error page
- `demo-info.html` — unlinked demo/setup information

## Demo Details

Demo login details are intentionally not shown in the website flow. Open `Where it is to access it ` directly to view demo accounts and the production migration guide.

## Current Technical State

This is a frontend prototype using browser `localStorage`.

That means:
- data is stored in the current browser only
- different devices do not share data yet
- authentication is simulated
- SMS/WhatsApp is not automatic yet

## How to Make It a Real Platform

### Recommended Stack

- Frontend: current HTML/CSS/JS or later React/Next.js
- Database: Supabase
- Authentication: Supabase Auth
- Role Security: Supabase Row Level Security
- SMS: Termii, Sendchamp, Twilio, or Africa's Talking
- WhatsApp: Meta WhatsApp Cloud API
- Hosting: Netlify + Supabase

### Database Tables Needed

- `users`
- `facilities`
- `visitor_passes`
- `access_logs`
- `notifications`

### Production Steps

1. Create a Supabase project.
2. Create the database tables.
3. Move demo users into Supabase Auth.
4. Store roles in a `profiles` table.
5. Replace localStorage read/write functions with Supabase queries.
6. Add Row Level Security policies.
7. Connect SMS/WhatsApp API for automatic delivery.
8. Add QR code generation.
9. Deploy frontend to Netlify.

## Netlify Deployment

Upload this folder to Netlify or connect it to GitHub. `index.html` will be served as the home page.

`404.html` and `_redirects` are included for error handling.

## Built By

HybridGfx

## v9 Admin Facility Fix

The Admin Panel now clearly shows:
- facility statistics
- facility cards
- facility table
- edit facility
- activate/deactivate facility
- delete facility
- restore default facilities
- refresh facility list
