# FestiBlast – Full-Stack E-Commerce Platform

## Project Overview

FestiBlast is a full-stack e-commerce web application designed for online crackers shopping. It provides customers with a simple and convenient platform to explore products, manage their shopping carts, register or log in, and place orders online.

The application also includes a separate admin dashboard that allows administrators to manage products, categories, customers, and orders efficiently. The platform uses React for the frontend, Node.js and Express.js for backend development, and MySQL (TiDB Cloud) for database management.

FestiBlast aims to simplify the online crackers purchasing process through an intuitive user interface and efficient backend management system.

## Key Features

- **Customer Website:** Browse and explore available crackers.
- **User Authentication:** Customer registration and login functionality.
- **Shopping Cart:** Add products to the cart and manage selected items using Local Storage.
- **Order Management:** Place orders and manage customer purchases.
- **Admin Dashboard:** Separate interface for administrative operations.
- **Product Management:** Add, update, and manage products.
- **Category Management:** Organize products into categories.
- **Customer Management:** View and manage registered customers.
- **Order Management:** Monitor and manage customer orders.

## Technology Stack

Frontend:
- React.js
- JavaScript
- HTML5
- CSS3

Backend:
- Node.js
- Express.js

Database:
- MySQL (TiDB Cloud)

Tools & Platforms:
- Git and GitHub
- Postman
- VS Code

## Project Structure

- `Frontend/` – Customer-facing React application.
- `Admin/` – Administrative dashboard.
- `Backend/` – Node.js and Express.js REST API.
- `Backend/.env.example` – Sample environment variable configuration.

## Database Configuration

The application uses MySQL-compatible TiDB Cloud for storing application data.

To configure the backend:

1. Navigate to the Backend directory.
2. Create a `.env` file using `.env.example` as a reference.
3. Add your database credentials and configuration.
4. Install dependencies using `npm install`.
5. Start the backend using `npm start`.

Note: Never commit your actual `.env` file or database credentials to GitHub.

## Future Enhancements

- Online payment gateway integration.
- Improved order tracking.
- Enhanced security and authentication.
- Responsive UI improvements.
- Additional customer features.
