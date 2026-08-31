# 🚀 Quick Deployment Guide

## Backend (Render) - Environment Variables

Copy these to Render:

```
PORT=5000
MONGO_URI=mongodb+srv://sachin124antigravitiy_db_user:82nNjXqByGhNePfp@managment.lo3nved.mongodb.net/management
JWT_SECRET=super-secret-jwt-key
CLOUDINARY_CLOUD_NAME=drukylijx
CLOUDINARY_API_KEY=977497512566912
CLOUDINARY_API_SECRET=_H1fMiZgHrLQWZIhizAwTUD19yM
FRONTEND_URL=https://your-netlify-url.netlify.app
```

**Build Settings:**
- Root Directory: `server`
- Build Command: `npm install`
- Start Command: `npm start`

---

## Frontend (Netlify) - Environment Variables

Copy this to Netlify:

```
VITE_API_URL=https://your-render-backend.onrender.com/api
```

**Build Settings:**
- Base directory: `client/client`
- Build command: `npm run build`
- Publish directory: `dist`

---

## Deployment Order

1. ✅ **GitHub** - Already done!
2. 🔵 **Render** - Deploy backend first, copy URL
3. 🟢 **Netlify** - Deploy frontend with backend URL
4. 🔄 **Update Render** - Add Netlify URL to FRONTEND_URL
5. ✅ **Test** - Visit Netlify URL and test login

---

## Important URLs

- **GitHub:** https://github.com/sachinsharma7828/school-managment
- **Render:** https://dashboard.render.com/
- **Netlify:** https://app.netlify.com/

---

## After Deployment

1. Update `FRONTEND_URL` in Render with your Netlify URL
2. Redeploy backend on Render
3. Test all features on your live site
