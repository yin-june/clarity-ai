# Clarity AI
AI meeting notes platform

# 1. Project Overview

# 2. Features

# 3. Tech Stack

# 4. Architecture Diagram

# 5. Database Schema

# 6. Setup Instructions
**Prerequisites**
Make sure you have the following installed:

* Node.js 18+ — nodejs.org
* Python 3.11+ — python.org
* PostgreSQL 15+ with the pgvector extension — pgvector install guide
* Git — git-scm.com

You'll also need accounts for:

Google AI Studio (free Gemini API key) — aistudio.google.com

Cloudinary (free file storage) — cloudinary.com

1. Clone the repo

``` bash
git clone https://github.com/yin-june/clarity-ai.git
cd clarity-ai
``` 

2. Database setup

Connect to PostgreSQL and run:

``` sql
CREATE DATABASE clarity_ai;
\c clarity_ai
CREATE EXTENSION IF NOT EXISTS vector;
``` 

Verify the extension loaded:

``` sql
SELECT * FROM pg_extension WHERE extname = 'vector';
``` 

3. Backend setup
Create and activate a virtual environment:

``` bash
cd backend
python -m venv venv

# macOS / Linux
source venv/bin/activate

# Windows
venv\Scripts\activate
``` 

Install dependencies:

``` bash
pip install -r requirements.txt
``` 
Configure environment variables:

``` bash
cp .env.example .env
``` 

Open .env and fill in every value:

``` env
# App
DEBUG=true 

# Database — replace with your PostgreSQL credentials
DATABASE_URL=postgresql+asyncpg://postgres:your_password@localhost:5432/clarity_ai

# Auth — generate a strong random secret
SECRET_KEY=your-very-long-random-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440

# AI — from Google AI Studio
GEMINI_API_KEY=your_gemini_api_key

# Cloudinary — from your Cloudinary dashboard
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# CORS — frontend URL (keep as-is for local dev)
ALLOWED_ORIGINS=http://localhost:3000
To generate a secure SECRET_KEY, run:
bashpython -c "import secrets; print(secrets.token_hex(32))"
Create the .env.example file for the backend (so teammates know what's needed):
bash# Inside apps/api/
cat > .env.example << 'EOF'
DEBUG=true
DATABASE_URL=postgresql+asyncpg://postgres:password@localhost:5432/clarity_ai
SECRET_KEY=change-me
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
GEMINI_API_KEY=
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
ALLOWED_ORIGINS=http://localhost:3000
EOF
``` 

**Start the backend server:**

``` bash
uvicorn app.main:app --reload --port 8000
``` 

On first startup, the app will:

* Enable the vector extension on your database

* Create all tables automatically (users, meetings, summaries, action_items, decisions, meeting_embeddings)

Confirm it's running by visiting http://localhost:8000/health — you should see:

``` json
{ "status": "ok", "app": "Clarity AI" }
``` 

Interactive API docs are at http://localhost:8000/docs.

4. Frontend setup (apps/web)

Open a new terminal tab:

``` bash
cd apps/web
npm install
``` 

Configure environment variables:

``` bash
cp .env.example .env.local
``` 

.env.local only needs one line for local development:

```env 
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

Start the frontend:

``` bash
npm run dev
``` 

The app is now running at http://localhost:3000.

5. Verify everything works
Run through this checklist:

* Go to http://localhost:3000 — landing page loads
* Click Get started → register with name, email, password
* You land on the dashboard — no meetings yet
* Click Upload meeting → drag in a .txt file (paste any meeting notes)
* You're redirected to the meeting detail page, status shows Pending then Processing
* After 15–60 seconds, status changes to Done and the summary appears
* Go to Search → type a natural language query → results appear with match scores


6. Sentence Transformers model download
On first upload, the backend will automatically download the all-MiniLM-L6-v2 embedding model (~90 MB) from Hugging Face. This happens once and is then cached. If you're in an environment with no internet access, pre-download it:
``` bash
python -c "from sentence_transformers import SentenceTransformer; SentenceTransformer('all-MiniLM-L6-v2')"
``` 


# 7. API Endpoints

# 8. AI Workflow

# 9. Screenshots

# 10. Future Improvements
