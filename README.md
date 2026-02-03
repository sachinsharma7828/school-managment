# 🏫 School Management System

A comprehensive full-stack school management application built with React and Node.js. This system helps manage students, teachers, classes, fees, salaries, assignments, attendance, and results.

## 🚀 Features

- **Student Management** - Add, edit, and manage student records
- **Teacher Management** - Manage teacher profiles and assignments
- **Class Management** - Organize classes and subjects
- **Fee Management** - Track student fees and payments
- **Salary Management** - Manage teacher salaries
- **Assignment System** - Create and track assignments
- **Attendance Tracking** - Monitor student attendance
- **Results & Exams** - Manage exam results
- **Parent Dashboard** - Parents can view student progress
- **Notice Board** - School-wide announcements
- **Profile Management** - User profile with image upload (Cloudinary)

## 📋 Tech Stack

### Frontend
- React 19
- React Router DOM
- Axios
- Vite

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT Authentication
- Cloudinary (Image uploads)
- Multer (File handling)

## 🛠️ Local Development Setup

### Prerequisites
- Node.js (v18 or higher)
- MongoDB Atlas account (or local MongoDB)
- Cloudinary account (for image uploads)

### 1. Clone the Repository
```bash
git clone https://github.com/sachinsharma7828/school-managment.git
cd school-managment
```

### 2. Backend Setup
```bash
cd server
npm install

# Create .env file (copy from .env.example)
cp .env.example .env
```

Edit `server/.env` with your credentials:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
FRONTEND_URL=http://localhost:5173
```

Start the backend:
```bash
npm start
# or for development with auto-reload
npm run dev
```

### 3. Frontend Setup
```bash
cd client/client
npm install

# Create .env file (copy from .env.example)
cp .env.example .env
```

Edit `client/client/.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## 🌐 Deployment

### Deploy Backend to Render

1. **Create a new Web Service** on [Render](https://render.com)
2. **Connect your GitHub repository**
3. **Configure the service:**
   - **Name:** school-management-backend
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment:** Node

4. **Add Environment Variables** (from `server/.env.example`):
   ```
   PORT=5000
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_secret_key
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   FRONTEND_URL=https://your-netlify-app.netlify.app
   ```

5. **Deploy** and copy your backend URL (e.g., `https://school-management-backend.onrender.com`)

### Deploy Frontend to Netlify

1. **Create a new site** on [Netlify](https://netlify.com)
2. **Connect your GitHub repository**
3. **Configure build settings:**
   - **Base directory:** `client/client`
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`

4. **Add Environment Variable:**
   ```
   VITE_API_URL=https://your-backend-url.onrender.com/api
   ```

5. **Deploy** and your app will be live!

### Post-Deployment Configuration

After both deployments are complete:

1. **Update Backend FRONTEND_URL:**
   - Go to Render dashboard → Your service → Environment
   - Update `FRONTEND_URL` to your Netlify URL
   - Redeploy the backend

2. **Test the Application:**
   - Visit your Netlify URL
   - Try logging in
   - Test all features to ensure API connectivity

## 📝 Git Setup

```bash
# Initialize git (if not already done)
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: School Management System"

# Set main branch
git branch -M main

# Add remote repository
git remote add origin https://github.com/sachinsharma7828/school-managment.git

# Push to GitHub
git push -u origin main
```

## 🔐 Default Admin Credentials

After deployment, you may need to create an admin user. Use the `createAdmin.js` script:

```bash
cd server
node createAdmin.js
```

## 📱 Application Structure

```
school-managment/
├── server/                 # Backend (Node.js/Express)
│   ├── models/            # MongoDB models
│   ├── routes/            # API routes
│   ├── middleware/        # Auth middleware
│   ├── utils/             # Utility functions
│   ├── uploads/           # File uploads
│   └── index.js           # Server entry point
│
├── client/client/         # Frontend (React/Vite)
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Page components
│   │   ├── context/       # Context API
│   │   └── App.jsx        # Main app component
│   └── public/            # Static assets
│
└── README.md              # This file
```

## 🐛 Troubleshooting

### CORS Errors
- Ensure `FRONTEND_URL` in backend `.env` matches your Netlify URL
- Check that both HTTP/HTTPS protocols match

### API Connection Issues
- Verify `VITE_API_URL` in frontend `.env` points to correct Render URL
- Ensure backend is running and accessible

### Database Connection
- Verify MongoDB connection string is correct
- Check MongoDB Atlas network access settings (allow all IPs: `0.0.0.0/0`)

### Image Upload Issues
- Verify Cloudinary credentials are correct
- Check Cloudinary dashboard for upload limits

## 📄 License

This project is open source and available under the MIT License.

## 👥 Support

For issues and questions, please create an issue on GitHub.

---

**Made with ❤️ for School Management**
