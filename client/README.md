# Reyu Jewels - Frontend (FE)
**Reyu Jewels Client** is a modern B2B diamond marketplace platform designed for seamless inventory management, inquiry handling, and order processing. This repository contains the Frontend source code built with React.Js and Typescript.


## 📖 Introduction

This repository contains the **Frontend (Client)** source code for Reyu Jewels. It is built with React 19 and Vite, focusing on speed, precision, and an elegant user experience tailored for the jewelry industry.

---

## ✨ Key Features (Frontend)

### 👤 User-Facing Experience
-   **🔍 Advanced Diamond Search**: Real-time filtering by Shape, Carat, Cut, Polish, Symmetry, Fluorescence, Lab, and more.
-   **💎 Interactive Inventory**: Dynamic listing of diamonds with detailed specifications and high-res media.
-   **🛒 Shopping Experience**: Persistent basket (cart) system, wishlist management, and inquiry submission.
-   **📊 Personalized Dashboard**: Access to order history, saved searches, and recent inquiry tracking.

### 🔐 Administration & Operations
-   **📦 Stock Inventory Management**: Tools for administrators to add, edit, and manage manual stock listings.
-   **📑 Order Management**: Efficiently track and manage customer orders through their lifecycle.
-   **📑 Inquiry CRM**: A central interface for managing and responding to customer inquiries.
-   **💼 Dashboard Analytics**: High-level overview of sales trends, inventory levels, and customer activity.

---

## 🛠️ Technology Stack

-   **Core Framework**: React 19 + TypeScript
-   **State Management**: Redux Toolkit (Slices) + Redux Saga (Async) + Redux Persist (Persistence)
-   **Styling**: Tailwind CSS + Material UI
-   **Routing**: React Router DOM 
-   **Forms & Validation**: React Hook Form + Zod
-   **API Integration**: Axios with custom interceptors and unified response handling
-   **UI Enhancement**: Lucide React, TanStack Table, Recharts, React Hot Toast

---

## 📁 Project Structure (Frontend)

```text
src/
├── 📁 assets/          # Global styles, fonts, and brand assets
├── 📁 components/      # Reusable UI components (Shared)
├── 📁 hooks/           # Custom React hooks (useAuth, useRedux)
├── 📁 pages/           # High-level views (Admin & User roles)
│   ├── 📁 admin/       # Stock & Inventory management pages
│   └── 📁 user/        # Marketplace, Cart, Profile, & Dashboard
├── 📁 redux/           # Global state (Store, Slices, Sagas)
├── 📁 routes/          # Navigation and role-based route protection
├── 📁 services/        # API service layer (Axios instances)
├── 📁 types/           # TypeScript interfaces and global types
├── 📁 utils/           # Shared constants and helper functions
└── 📁 validation/      # Form validation schemas (Zod)
```

---

## ⚙️ Installation & Setup

### Prerequisites

- Node.js (v20.x or higher)

### Steps

1. **Clone the repository**:
   ```bash
   git clone https://github.com/shreya-logicgo/reyu-jewels.git
   cd reyu-jewels
   ```

2. **Navigate to the client directory**:
   ```bash
   cd client
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Environment Configuration**:
   Create a `.env` file in the `client` directory and add your configurations (refer to `.env.example`):
   ```env
   VITE_API_BASE_URL = YOUR_BACKEND_URL
   VITE_ENCRYPTION_KEY= YOUR_SECRET_KEY

   
   ```

---

5. **Run the frontend side**:
   ```bash
   npm run dev
   ```
---

