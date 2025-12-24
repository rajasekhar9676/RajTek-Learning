# Setup Guide - Learning Platform

## Prerequisites

- Node.js 18+ installed
- npm or yarn
- Supabase account (free tier available)

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a free account
2. Create a new project
3. Go to Project Settings > API
4. Copy your project URL and anon key

## Step 3: Set Up Database

1. In Supabase dashboard, go to SQL Editor
2. Copy and paste the contents of `database/schema.sql`
3. Run the SQL script to create all tables

## Step 4: Configure Environment Variables

1. Copy `.env.local.example` to `.env.local`
2. Fill in your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Step 5: Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Step 6: Create Your First User

1. Go to `/register`
2. Create an account
3. The user profile will be automatically created

## Step 7: Set Up Storage (Optional)

For video and file uploads:

1. In Supabase dashboard, go to Storage
2. Create buckets:
   - `videos` - for course videos
   - `materials` - for course materials
   - `thumbnails` - for course thumbnails
   - `avatars` - for user avatars

3. Set bucket policies:
   - Public read access for videos and thumbnails
   - Authenticated write access for materials

## Step 8: Configure Authentication (Optional)

1. In Supabase dashboard, go to Authentication > Providers
2. Enable email/password authentication (default)
3. Optionally enable OAuth providers (Google, GitHub, etc.)

## Next Steps

1. Create your first course as an instructor
2. Add modules and lessons
3. Upload videos or use YouTube/Vimeo URLs
4. Add learning materials
5. Create interview questions
6. Schedule live sessions

## Video Hosting Options

### Option 1: YouTube (Free)
- Upload videos to YouTube
- Use YouTube URLs in lessons
- No additional setup needed

### Option 2: Mux (Recommended for Production)
- Sign up at [mux.com](https://mux.com)
- Get API keys
- Add to `.env.local`:
```env
NEXT_PUBLIC_MUX_TOKEN_ID=your_mux_token_id
NEXT_PUBLIC_MUX_TOKEN_SECRET=your_mux_token_secret
```

### Option 3: Cloudflare Stream
- Sign up at [cloudflare.com](https://cloudflare.com)
- Get account ID and API token
- Add to `.env.local`:
```env
NEXT_PUBLIC_CLOUDFLARE_ACCOUNT_ID=your_account_id
NEXT_PUBLIC_CLOUDFLARE_API_TOKEN=your_api_token
```

## Live Sessions Setup

### Option 1: Daily.co (Recommended)
1. Sign up at [daily.co](https://daily.co)
2. Get API key
3. Add to `.env.local`:
```env
NEXT_PUBLIC_DAILY_API_KEY=your_daily_api_key
```

### Option 2: Zoom SDK
1. Create Zoom app
2. Get SDK credentials
3. Configure in code

## Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your repository
4. Add environment variables
5. Deploy!

### Environment Variables for Production

Make sure to add all environment variables in Vercel dashboard:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- Any other API keys you're using

## Troubleshooting

### Database Connection Issues
- Check your Supabase URL and keys
- Verify RLS policies are set correctly
- Check Supabase project is active

### Authentication Issues
- Verify email confirmation is disabled for development
- Check Supabase Auth settings
- Ensure user_profiles table exists

### Video Playback Issues
- Check video URLs are valid
- Verify video hosting service is configured
- Check CORS settings if using external videos

## Support

For issues or questions:
1. Check the documentation files
2. Review Supabase logs
3. Check browser console for errors



