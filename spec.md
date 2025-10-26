# Komit.fit   On Chain Fitness Accountability Pacts

## Overview
Komit.fit is a decentralized application for creating and joining fitness accountability pacts where participants stake ICP tokens and commit to daily check-ins. The application is fully in Bahasa Indonesia with a minimalist, mobile-first design using #00B8C6 as the primary color.

## Authentication
- Internet Identity integration for user authentication
- Login required for creating challenges, joining challenges, and accessing user dashboard

## Pages and Features

### Landing Page
- Three interactive information cards:
  - "Buat Pakta Olahraga" - When clicked, checks authentication. If not logged in, prompts login. After login, navigates to "Formulir Pakta Baru" page
  - "Gabung Tantangan" - When clicked, navigates to Challenge Gallery page
  - "Akuntabilitas On-Chain" - When clicked, opens modal with trust information
- Internet Identity login option

### Formulir Pakta Baru Page (New Challenge Form)
- Form with input fields:
  - judul_pakta (text input)
  - deskripsi_pakta (textarea)
  - durasi_hari (number input)
  - jumlah_stake (number input, ICP/ckBTC)
  - batas_peserta (optional number input)
- Submit button creates new challenge on-chain
- On successful creation, redirects to the new challenge's detail page

### Challenge Gallery Page
- Grid display of all active and upcoming fitness pacts
- Each challenge card is clickable and shows:
  - Challenge title
  - Number of participants
  - Required ICP stake amount
  - Total prize pool
- Clicking a card navigates to challenge detail page

### Challenge Detail Page
- Complete challenge information including:
  - Description and rules
  - List of current participants
  - Challenge duration and requirements
- "Gabung Pakta Ini" button that:
  - Checks authentication (prompts login if needed)
  - Triggers wallet transaction for required stake
  - On successful payment, adds user as participant on-chain

### User Dashboard (Private)
- List of all challenges the user has joined
- For each joined challenge:
  - "CHECK-IN HARI INI" button for daily check-in
  - Progress tracking (e.g., "Anda sudah check-in 5 dari 30 hari")
  - Challenge status and remaining days

### Akuntabilitas On-Chain Modal
- Modal overlay with:
  - Title: "Kepercayaan Anda Ditenagai oleh Kode"
  - Three bullet points: Aman, Netral, Transparan
  - Lock or shield icon
  - "Tutup" button to close modal

## Backend Data Storage
- Challenge information (title, description, rules, stake amount, duration, participant limit)
- Participant lists for each challenge
- Daily check-in records for each participant
- ICP staking and prize pool management
- User participation history

## Backend Operations
- Create new fitness challenges from user form submissions
- Handle ICP staking when users join challenges
- Record daily check-ins on-chain
- Calculate and distribute prize pools
- Validate user participation and check-in eligibility
- Manage challenge lifecycle (active, completed, expired)
- Validate challenge creation parameters

## Technical Requirements
- All data and logic must be 100% on-chain using ICP canisters
- ICP token staking and prize distribution functionality
- Input validation for all user interactions
- Toast notifications for user feedback
- Clear loading, empty, and error states
- Mobile-first responsive design
- High contrast UI with minimalist approach
- No external APIs or serverless storage
