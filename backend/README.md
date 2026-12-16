# ZANBAS - E-Commerce Backend

## Project Description
ZANBAS is an e-commerce website backend developed using Node.js, Express.js, and MongoDB.

The backend manages products and customer reviews and provides RESTful API endpoints to connect with the frontend.

## Technologies Used
- Node.js
- Express.js
- MongoDB
- Mongoose
- dotenv
- Nodemon

## Database Models

### 1. Product
Stores product information, including:
- productId
- name
- description
- price
- category
- brand
- image
- rating
- reviews
- stock
- tag

### 2. Review
Stores customer reviews, including:
- customerName
- email
- product
- rating
- comment

## Installation

1. Install Node.js.
2. Install MongoDB.
3. Open the backend folder in the terminal.
4. Install dependencies:

```bash
npm install
```

## Environment Variables

Create a `.env` file in the backend folder:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/zanbas
```

## Run the Project

Start the development server:

```bash
npm run dev
```

Seed the database with sample products:

```bash
npm run seed
```

The server runs at:

`http://localhost:5000`

## API Endpoints

### Products

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/products | Get all products |
| GET | /api/products/:id | Get product by ID |
| POST | /api/products | Add a new product |
| PUT | /api/products/:id | Update a product |
| DELETE | /api/products/:id | Delete a product |

### Category Filter

`GET /api/products?category=electronics`

### Reviews

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/reviews | Get all reviews |
| POST | /api/reviews | Add a new review |

## Frontend Integration

The frontend communicates with the backend using the Fetch API to retrieve product data from the REST API.

## Notes
- The `.env` file contains environment variables and should not be uploaded.
- The `node_modules` folder should not be submitted.
- The `.gitignore` file excludes both `.env` and `node_modules`.