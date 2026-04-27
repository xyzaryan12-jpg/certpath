# CertPath Migration TODO

## ✅ Completed
- [x] Backend: app.module.ts with all modules registered
- [x] Backend: main.ts with CORS, validation pipe, global prefix
- [x] Frontend: package.json, vite.config.js, index.html, main.jsx
- [x] Frontend: AuthContext.jsx with api instance and interceptors
- [x] Frontend: index.css with all dark theme styles
- [x] Frontend: Navbar.jsx, ProtectedRoute.jsx
- [x] Frontend: Login.jsx, Register.jsx
- [x] Frontend: Dashboard.jsx, Certifications.jsx, Topics.jsx, Milestones.jsx, Progress.jsx
- [x] Frontend: All pages use `api` from AuthContext (correct /api prefix)

## 🔄 Next Steps
1. Install backend dependencies: `cd backend && npm install`
2. Install frontend dependencies: `cd frontend && npm install`
3. Create `.env` file in backend folder with:
   ```
   MONGODB_URI=mongodb://localhost:27017/certpath
   JWT_SECRET=your-secret-key
   PORT=3001
   ```
4. Start MongoDB locally (or use MongoDB Atlas)
5. Run backend: `cd backend && npm run start:dev`
6. Run frontend: `cd frontend && npm run dev`
7. Register a user via frontend at `/register`
8. Test CRUD operations for certifications, topics, milestones

