# Product Requirements Document (PRD): MeetingHub

## 1. Product Overview
**Project Name:** MeetingHub
**Description:** A smart meeting room booking web application designed for internal corporate use. It optimizes meeting room resource management, eliminates double-booking issues, and features an approval workflow with real-time status notifications. The system emphasizes user experience (UX) with a modern, dark-themed design.

## 2. Objectives
- To reduce redundancy and eliminate double-booking errors.
- To empower employees to view room availability and make bookings seamlessly.
- To provide Managers/Admins with an organized approval and management system.
- To collect meeting room utilization data for future analysis.

## 3. Roles & Permissions (RBAC)
The system is designed with 3 distinct user roles:

1. **User (General Employee):**
   - View meeting room listings and their amenities.
   - View the meeting room availability calendar.
   - Create room bookings (specify title, date, 30-minute time slots, and set up recurring bookings).
   - View personal booking history and statuses.
   - Cancel personal bookings (if the date/time has not passed).
   - Receive in-app notifications regarding booking statuses.

2. **Manager (Approver):**
   - Has all User permissions.
   - Access to the **Approvals** dashboard.
   - Approve or Reject (with required reasoning) booking requests from Users.

3. **Admin (System Administrator):**
   - Has all Manager permissions.
   - Access to the **Admin Rooms** dashboard: Add, edit, or delete meeting rooms (Name, Capacity, Location, Floor, Image, Amenities, Active Status).
   - Access to the **Admin Users** dashboard: Manage user roles (Promote Users to Managers or Admins).

## 4. Key Features

### 4.1 Authentication & Security
- Secure login using Email/Password and Google OAuth.
- Bot and spam protection on Login, Register, and Booking forms using **Cloudflare Turnstile**.
- Comprehensive data validation on both Client and Server sides using **Zod**.
- Database-level security enforcement using **Row Level Security (RLS)**.

### 4.2 Smart Booking Engine
- **Time Slot Selection:** Continuous 30-minute block selection (e.g., 09:00 - 10:30).
- **Conflict Prevention:** Database-level conflict resolution using a custom PostgreSQL function (`check_booking_conflict`) to prevent race conditions.
- **Recurring Booking:** Support for automated recurring bookings (weekly or bi-weekly) with a configurable end date.

### 4.3 Calendar & Dashboard
- **Dashboard:** A daily overview showing personal stats, total rooms, pending approvals, and quick action links.
- **Weekly Calendar:** A visual weekly grid showing booking time blocks, filterable by specific meeting rooms.

### 4.4 In-app Notifications
- Real-time notification bell with an unread count badge.
- Automatic notifications triggered when:
  - A new booking request is made (sent to Managers/Admins).
  - A booking is approved (sent to the User).
  - A booking is rejected with a reason (sent to the User).
  - A booking is cancelled.

## 5. Technical Specifications

### Tech Stack
- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4 (Custom Design System)
- **Database & Backend:** Supabase (PostgreSQL)
- **Authentication:** Supabase Auth (Email + Google OAuth)
- **Validation:** Zod
- **Date/Time Manipulation:** date-fns

### Database Schema (Core Tables)
- `profiles`: Stores user data (id, email, full_name, role).
- `rooms`: Stores room data (id, name, capacity, description, location, floor, amenities, image_url, is_active).
- `bookings`: Stores booking data (id, room_id, user_id, title, description, booking_date, start_time, end_time, status, is_recurring, recurrence_pattern, etc.).
- `notifications`: Stores alerts (id, user_id, title, message, type, is_read).

## 6. Design System
Based on the Spline-inspired aesthetic:
- **Theme:** Dark Mode (Canvas: Pure Black `#000000`, Surface: `#191a1d`).
- **Accent Color:** Cobalt Blue (`#0062ff`) as primary, with Purple and Emerald accents.
- **Typography:** Inter Font (Modern sans-serif).
- **Elements:** Subtle glassmorphism, 16px corner rounding (radius-lg) by default, interactive buttons with loading states and hover glow effects.

## 7. Future Enhancements
- **Phase 2:** External notifications integration (Email / Line Notify / Slack).
- **Phase 3:** Full corporate SSO support (SAML / Azure AD).
- **Phase 4:** Report exporting (CSV/PDF) for resource utilization analytics.
- **Phase 5:** Native Mobile Application (React Native) for on-the-go booking.
