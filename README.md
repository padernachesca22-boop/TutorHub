
# TutorHub

## Project Description

TutorHub is a mobile application that allows students
to browse tutoring sessions, book available slots,
and confirm attendance through GPS-based check-in.

## Features

- User registration and login
- User logout
- Browse tutoring sessions
- Search by subject or tutor
- Category filtering
- Session details
- Online session booking
- Duplicate booking prevention
- Automatic seat deduction
- My Bookings screen
- GPS-based attendance check-in
- Supabase database integration

## Technologies Used

- React Native
- Expo
- TypeScript
- Supabase
- React Navigation
- Expo Location
- Git and GitHub

## Installation

1. Clone the repository:

   git clone https://github.com/padernachesca22-boop/TutorHub.git

2. Open the project folder:

   cd TutorHub

3. Install dependencies:

   npm install

4. Create a .env.local file containing:

   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
   EXPO_PUBLIC_SUPABASE_KEY=your_publishable_key

5. Configure the Supabase database, tables,
   security policies, seat deduction trigger,
   and GPS check-in function.

6. Start the application:

   npx expo start

7. Scan the QR code using Expo Go.

## GPS Check-in

Students must be within 100 meters of the assigned
tutoring location to confirm their attendance.

## Testing Status

- Expo Doctor: 20/20 checks passed
- TypeScript: No compilation errors
- Authentication: Tested
- Booking functionality: Tested
- GPS outside-radius rejection: Tested
- Successful GPS attendance saving: Pending field testing

## Limitations

- Tutoring location coordinates require verification.
- GPS spoofing protection is not implemented.
- Schedule-based check-in restrictions are not implemented.

## Developer

Chesca Kiesha Paderna
BS Information Technology - 3B

University of Science and Technology
of Southern Philippines - Villanueva Campus

## Academic Purpose

This application was developed as a Performance
Innovative Task (PIT) for Mobile Programming.
