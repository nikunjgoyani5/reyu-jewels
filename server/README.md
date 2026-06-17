# Reyu Jewels Backend (BE)

Reyu Jewels is a modern B2B diamond marketplace platform designed for seamless inventory management, inquiry handling, and order processing. This repository contains the backend source code built with Node.js, Express, and TypeScript.

---

## 🚀 Features

- **User Authentication**: Secure registration and login with JWT and OTP verification.
- **Diamond Marketplace**: Advanced search and filtering for diamond inventory.
- **Admin Dashboard**: Comprehensive analytics and management tools for administrators.
- **Inquiry System**: Users can add diamonds to a basket and submit inquiries.
- **Bulk Import**: Support for importing diamond data from Excel/CSV files.
- **Order Management**: Track and manage orders from inquiry to completion.
- **Wishlist & Saved Searches**: Personalized user experience for frequent searches and favorite items.
- **Automated Notifications**: Email alerts via Brevo (Sendinblue) for registration and order updates.

---

## 🛠️ Technologies Used

- **Core**: [Node.js](https://nodejs.org/), [Express.js](https://expressjs.com/), [TypeScript](https://www.typescriptlang.org/)
- **Database**: [MongoDB](https://www.mongodb.com/) with [Mongoose](https://mongoosejs.com/)
- **Media Storage**: [Cloudinary](https://cloudinary.com/)
- **Email Service**: [Brevo](https://www.brevo.com/) (SIB API)
- **Validation**: [Zod](https://zod.dev/)
- **Logging**: [Winston](https://github.com/winstonjs/winston)
- **Utils**: Axios, Bcrypt, Multer, XLSX, Date-fns

---

## 📂 Project Structure

```text
reyu-jewels-be/
├── server/
│   ├── src/
│   │   ├── config/       # Environment and service configurations
│   │   ├── constants/    # Global constants and enums
│   │   ├── middlewares/  # Express middlewares (auth, error handling)
│   │   ├── models/       # Mongoose database schemas
│   │   ├── modules/      # Feature-specific logic (controllers, services)
│   │   ├── routes/       # API route definitions
│   │   ├── types/        # TypeScript type definitions
│   │   ├── utils/        # Reusable utility functions
│   │   └── server.ts     # Application entry point
│   ├── package.json      # Dependencies and scripts
│   └── tsconfig.json     # TypeScript configuration
├── API_DOCUMENTATION.md  # Detailed API endpoint reference
└── README.md             # Project overview (this file)
```

---

## ⚙️ Installation & Setup

### Prerequisites

- Node.js (v20.x or higher)
- npm 
- MongoDB instance (Local or Atlas)
- Cloudinary Account (for media uploads)
- Brevo Account (for emails)

### Steps

1. **Clone the repository**:
   ```bash
   git clone https://github.com/shreya-logicgo/reyu-jewels-be.git
   cd reyu-jewels-be
   ```

2. **Navigate to the server directory**:
   ```bash
   cd server
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Environment Configuration**:
   Create a `.env` file in the `server` directory and add your configurations (refer to `.env.example`):
   ```env
   PORT=5000
   MONGO_URI=your_mongodb_uri
   NODE_ENV=development
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRES_IN=7d
   CLIENT_URL=http://localhost:3000
   BREVO_API_KEY=your_brevo_key
   BREVO_SENDER_EMAIL=your_sender_email
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   LOG_LEVEL=development
   OTP_EXPIRY_MINUTES=10
   RESET_TOKEN_EXPIRES_IN=1h
   ```

---

## 🏃 Running the Application

| Action | Command |
| :--- | :--- |
| **Start Development Server** | `npm run dev` |
| **Build for Production** | `npm run build` |

The API will be available at `http://localhost:5000/api`.

---

## 📖 API Documentation

For detailed information on all available endpoints, please refer to the [API Documentation](API_DOCUMENTATION.md).
