# Getting Started - Learning Platform

## 🎉 Congratulations!

Your learning platform is fully implemented! Here's how to get it running.

## Quick Start (5 minutes)

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Supabase

1. **Create Account**: Go to [supabase.com](https://supabase.com) and sign up (free)
2. **Create Project**: Click "New Project" and fill in details
3. **Get Credentials**: 
   - Go to Project Settings > API
   - Copy "Project URL" and "anon public" key

### 3. Set Up Database

1. In Supabase dashboard, click "SQL Editor"
2. Click "New Query"
3. Copy the entire contents of `database/schema.sql`
4. Paste and click "Run"
5. Wait for success message ✅

### 4. Configure Environment

1. Copy `.env.local.example` to `.env.local`
2. Open `.env.local` and add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🚀

## First Steps

### 1. Create Your Account
- Go to `/register`
- Create your account
- You'll be redirected to dashboard

### 2. Test Features
- Browse courses at `/courses`
- Check interview questions at `/interview`
- View live sessions at `/live`
- Explore community at `/community`
- See projects at `/projects`

### 3. Create Test Data (Optional)

You can add sample data through Supabase dashboard:

**Add a Course:**
```sql
INSERT INTO courses (title, slug, description, category, instructor_id, is_published)
VALUES (
  'Introduction to React',
  'intro-to-react',
  'Learn React from scratch',
  'Frontend',
  'your-user-id',
  true
);
```

**Add Interview Question:**
```sql
INSERT INTO interview_questions (title, question, category, difficulty, technology)
VALUES (
  'What is React?',
  'Explain what React is and its main features.',
  'Frontend',
  'easy',
  'React'
);
```

## What's Included

✅ **Complete Authentication** - Login, Register, User Profiles  
✅ **Course Management** - Create, Browse, Enroll  
✅ **Video Player** - With progress tracking  
✅ **Live Sessions** - Schedule and join  
✅ **Interview Prep** - Question bank  
✅ **Projects** - Submit and get feedback  
✅ **Community** - Forums and discussions  
✅ **Dashboard** - Progress tracking  
✅ **Database** - Full schema with security  

## Next Steps

1. **Customize Branding**
   - Update colors in `app/globals.css`
   - Change logo in `components/navbar.tsx`
   - Update site name

2. **Add Content**
   - Create courses
   - Add lessons with videos
   - Create interview questions
   - Add projects

3. **Configure Video Hosting**
   - Use YouTube (free, easiest)
   - Or set up Mux/Cloudflare Stream
   - See `SETUP.md` for details

4. **Set Up Live Sessions**
   - Configure Daily.co or Zoom
   - See `SETUP.md` for instructions

5. **Deploy**
   - Push to GitHub
   - Deploy to Vercel (free)
   - Add environment variables

## Troubleshooting

### "Cannot find module" errors
Run `npm install` to install dependencies.

### Database connection errors
- Check your Supabase URL and keys
- Make sure you ran the schema.sql file
- Verify project is active in Supabase

### Authentication not working
- Check Supabase Auth settings
- Verify email confirmation is disabled for testing
- Check browser console for errors

### Videos not playing
- Verify video URLs are correct
- Check if using YouTube/Vimeo URLs
- For custom hosting, configure API keys

## Need Help?

1. Check `SETUP.md` for detailed setup
2. Review `README_IMPLEMENTATION.md` for features
3. Check Supabase documentation
4. Review Next.js documentation

## Cost Estimate

**Free Tier (Perfect for Starting):**
- Supabase: Free (500MB DB, 2GB storage)
- Vercel: Free hosting
- YouTube: Free video hosting
- **Total: $0/month** 🎉

**Small Scale (100-1000 users):**
- Supabase Pro: $25/month
- Vercel: Free
- Mux/Stream: $10-50/month
- **Total: ~$35-75/month**

## You're All Set! 🚀

Your learning platform is ready to use. Start adding content and customize it to fit your needs!

**Happy Teaching! 📚**



