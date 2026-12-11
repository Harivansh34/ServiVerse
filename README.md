# ServiVerse – Local Service Booking Platform

ServiVerse is a full-stack web application that connects customers with trusted local service providers. It makes discovering, booking, and managing household services easier through a single platform.

Customers can explore services, find professionals, book appointments, and share reviews. Service providers can manage their profiles and bookings, while administrators oversee platform activities.

## ✨ Features

### Customer
- Register and log in securely.
- Browse available local services.
- Search and discover service providers.
- View provider profiles and reviews.
- Book and manage service appointments.
- Update personal profile information.
- Upload and manage profile photos.
- Submit reviews and ratings.

### Service Provider
- Register as a service provider.
- Manage provider profile information.
- Display offered services and pricing.
- Manage incoming bookings.
- View customer reviews.

### Administrator
- Access the admin dashboard.
- Manage users and service providers.
- Manage platform services.
- Monitor bookings and platform activity.

### Additional Features
- JWT-based authentication.
- Password hashing using bcrypt.
- Forgot password and OTP-based password reset.
- Role-based access control.
- Profile photo upload and removal.
- Responsive user interface.

## 🛠️ Technologies Used

| Area | Technologies |
|---|---|
| Frontend | React.js, JavaScript, CSS |
| Frontend Tool | Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcrypt |
| API Testing | Postman |
| Version Control | Git, GitHub |

## 📁 Project Structure

```text
ServiVerse/
│
├── Backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── uploads/
│   ├── server.js
│   └── package.json
│
├── Frontend/
│   └── Unified Frontend/
│       ├── public/
│       ├── src/
│       │   ├── components/
│       │   ├── context/
│       │   ├── pages/
│       │   ├── services/
│       │   └── styles.css
│       ├── index.html
│       └── package.json
│
├── .gitignore
└── README.md
```

## 🚀 Getting Started

Follow these instructions to run ServiVerse locally.

### 1. Clone the Repository

```bash
git clone https://github.com/Harivansh34/ServiVerse.git
cd ServiVerse
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd Backend
npm install
```

Create a `.env` file inside the `Backend` directory and configure the environment variables required by the backend, including your MongoDB connection string, JWT secret, server port, and email configuration if password-reset emails are enabled.

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal and navigate to the frontend directory from the project root:

```bash
cd "Frontend/Unified Frontend "
npm install
```

Create a `.env` file in the frontend directory:

```env
VITE_API_BASE_URL=http://localhost:3002/api
```

Start the frontend:

```bash
npm run dev
```

### 4. Open the Application

Visit:

```text
http://localhost:5173
```

Make sure MongoDB is running and the backend is configured correctly before using the application.

## 🔐 Environment Variables

Keep environment variables private. Never upload your actual `.env` files, passwords, API keys, or database credentials to GitHub.

Use `.env.example` files to document required configuration without exposing secrets.

## 📸 Screenshots

Screenshots of the application can be added here to demonstrate:

- Home page
- Login and registration
- Customer dashboard
- Services listing
- Provider listing and details
- Booking management
- Admin dashboard

## 🔮 Future Improvements

- Online payment integration.
- Real-time booking notifications.
- Advanced provider search and filtering.
- Enhanced analytics for administrators.
- Deployment and production optimization.

## 👨‍💻 Author

**Harivansh Singh**

GitHub: [@Harivansh34](https://github.com/Harivansh34)

## 📄 License

This project is developed as an academic project. A license can be added if the project is intended for public reuse.

---

⭐ If you find this project interesting, consider giving the repository a star!