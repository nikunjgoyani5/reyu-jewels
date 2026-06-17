# Reyu Jewels API Documentation

This document provides detailed information about the Reyu Jewels Backend API endpoints.

**Base URL:** `http://localhost:5000/api`

---

## Table of Contents
1. [Authentication](#authentication)
2. [Auth Module](#1-auth-module)
3. [Admin Module](#2-admin-module)
4. [Diamonds Module](#3-diamonds-module)
5. [Inquiries Module](#4-inquiries-module)
6. [Diamond Import Module](#5-diamond-import-bulk)
7. [Orders Module](#6-orders-module)
8. [Saved Searches Module](#7-saved-searches-module)
9. [Inquiry Basket Module](#8-inquiry-basket-module)
10. [Wishlist Module](#9-wishlist-module)
11. [User Orders Module](#10-user-orders-module)
12. [User Dashboard Module](#11-user-dashboard-module)
13. [Error Responses](#error-responses)
14. [Status Codes](#status-codes)

---

## Authentication

Most endpoints (except registration and login) require a **Bearer Token**.

- **Header:** `Authorization: Bearer <your_jwt_token>`

---

## 1. Auth Module

### Register
Processes a new user registration.
- **Method:** `POST`
- **URL:** `/auth/register`
- **Body (JSON):**
```json
{
    "fullName": "John Doe",
    "companyName": "Jewels Co",
    "userName": "johndoe",
    "email": "john@example.com",
    "password": "Password123!",
    "contactNo": "+918998045878",
    "businessType": "RETAILER",
    "country": "India",
    "officeAddress": "123 Street Address"
}
```

### Verify OTP
Verifies the user's email using the OTP sent during registration.
- **Method:** `POST`
- **URL:** `/auth/verify-otp`
- **Body (JSON):**
```json
{
    "email": "john@example.com",
    "otp": "123456"
}
```

### Login
Authenticates a user and returns a JWT token.
- **Method:** `POST`
- **URL:** `/auth/login`
- **Body (JSON):**
```json
{
    "email": "john@example.com",
    "password": "Password123!"
}
```

### Get Current User (Me)
Returns the profile of the currently authenticated user.
- **Method:** `GET`
- **URL:** `/auth/me`
- **Auth:** Bearer Token required.

### Forgot Password
Sends a password reset link to the user's email.
- **Method:** `POST`
- **URL:** `/auth/forgot-password`
- **Body (JSON):**
```json
{
    "email": "john@example.com"
}
```

### Reset Password
Resets the password using a token.
- **Method:** `POST`
- **URL:** `/auth/reset-password`
- **Query Params:** `?token=<resetToken>`
- **Body (JSON):**
```json
{
    "password": "NewPassword123!",
    "confirmPassword": "NewPassword123!"
}
```

### Logout
Invalidates the current session. (Typically handled client-side by deleting the token, but this endpoint handles any server-side cleanup).
- **Method:** `POST`
- **URL:** `/auth/logout`
- **Auth:** Bearer Token required.

### Resend OTP
Resends the OTP to the user's email.
- **Method:** `POST`
- **URL:** `/auth/resend-otp`
- **Body (JSON):**
```json
{
    "email": "john@example.com"
}
```

---

## 2. Admin Module

### Create Admin
Creates a new admin user (requires high-level privileges).
- **Method:** `POST`
- **URL:** `/admin/create`
- **Auth:** Bearer Token (Super Admin required)
- **Body (JSON):** Same as Register.

### Get Admin Profile
Retrieves the profile of the currently authenticated admin.
- **Method:** `GET`
- **URL:** `/admin/profile`
- **Auth:** Bearer Token (Admin required)

### Update Admin Profile
Updates the admin's profile information.
- **Method:** `PUT`
- **URL:** `/admin/profile`
- **Auth:** Bearer Token (Admin required)
- **Body (JSON):**
```json
{
    "fullName": "Updated Name",
    "officeAddress": "New Address"
}
```

### Dashboard Analytics
Fetch aggregated data for the admin dashboard including statistics on diamonds, inquiries, orders, and users.
- **Method:** `GET`
- **URL:** `/admin/dashboard`
- **Auth:** Bearer Token (Admin required)
- **Query Params:**
    - `start`: Start Date (ISO 8601 format, Optional)
    - `end`: End Date (ISO 8601 format, Optional)
    - `status`: Specific stone status to get stats for (e.g., `AVAILABLE`, `ON_MEMO`, `SOLD`, Optional)

---

## 3. Diamonds Module

### Get Filter Configuration
Retrieves available filter options for diamond search (public endpoint).
- **Method:** `GET`
- **URL:** `/diamonds/filter-config`
- **Auth:** Not required

### Get Diamonds (List & Filter)
Retrieves a paginated list of diamonds with advanced filtering options.
- **Method:** `GET`
- **URL:** `/diamonds`
- **Auth:** Not required
- **Query Params:**
    - `search`: Keyword search (Optional)
    - `page`: Page number (Default: 1)
    - `limit`: Items per page (Default: 10)
    - `shape`, `clarity`, `color`, `lab`, `location`, etc. (Filters)
    - `minCarat`, `maxCarat`, `minTotalPrice`, `maxTotalPrice`, etc. (Range Filters)

### Get Diamond By ID
Retrieves detailed information about a specific diamond.
- **Method:** `GET`
- **URL:** `/diamonds/:diamondId`
- **Auth:** Not required

### Get Share Preview
Retrieves diamond details for sharing purposes (public endpoint).
- **Method:** `GET`
- **URL:** `/diamonds/share/:diamondId`
- **Auth:** Not required

### Create Diamond
Creates a new diamond entry (Admin only).
- **Method:** `POST`
- **URL:** `/diamonds`
- **Auth:** Bearer Token (Admin required)
- **Body:** `form-data`
    - `name`: string
    - `certificateNumber`: string
    - `lab`: string (e.g., GIA, IGI)
    - `stoneId`: string
    - `images`: file[] (Max 5 images)
    - `video`: file (Optional)
    - `certificateUrl`: string or file (Optional)
    - Other diamond specifications (shape, carat, color, clarity, cut, polish, symmetry, fluorescence, etc.)

### Update Diamond
Updates an existing diamond entry (Admin only).
- **Method:** `PUT`
- **URL:** `/diamonds/:diamondId`
- **Auth:** Bearer Token (Admin required)
- **Body:** `form-data` (Pass fields to update)

### Update Diamond Status
Updates the availability status and visibility of a diamond (Admin only).
- **Method:** `PATCH`
- **URL:** `/diamonds/status/:diamondId`
- **Auth:** Bearer Token (Admin required)
- **Body (JSON):**
```json
{
    "availabilityStatus": "SOLD",
    "isVisible": false
}
```

### Delete Diamond
Deletes a diamond entry (Admin only).
- **Method:** `DELETE`
- **URL:** `/diamonds/:diamondId`
- **Auth:** Bearer Token (Admin required)

---

## 4. Inquiries Module

### Create Inquiry
Creates a new inquiry for diamonds (User endpoint).
- **Method:** `POST`
- **URL:** `/inquiries`
- **Auth:** Bearer Token required
- **Body (JSON):**
```json
{
    "items": [
        {
            "diamondId": "diamond_bson_id",
            "quantity": 1
        }
    ],
    "useBasket": false,
    "message": "Interested in these stones."
}
```

### Get Inquiries (Admin)
Retrieves a list of all inquiries with filtering and pagination (Admin only).
- **Method:** `GET`
- **URL:** `/inquiries`
- **Auth:** Bearer Token (Admin required)
- **Query Params:** `?page=1&limit=10&status=PENDING`

### Get Inquiry Details
Retrieves detailed information about a specific inquiry (Admin only).
- **Method:** `GET`
- **URL:** `/inquiries/:inquiryId`
- **Auth:** Bearer Token (Admin required)

### Get Recent Inquiries
Retrieves the most recent inquiries for the authenticated user.
- **Method:** `GET`
- **URL:** `/inquiries/recent`
- **Auth:** Bearer Token required

### Get User Inquiry Details
Retrieves detailed information about a specific inquiry for the authenticated user.
- **Method:** `GET`
- **URL:** `/inquiries/my/:inquiryId`
- **Auth:** Bearer Token required

### Update Inquiry Item Status (Admin)
Updates the status of a specific diamond within an inquiry.
- **Method:** `PATCH`
- **URL:** `/inquiries/:inquiryId/items/:diamondId/status`
- **Auth:** Bearer Token (Admin required)
- **Body (JSON):**
```json
{
    "status": "APPROVED",
    "updateInventory": true
}
```

---

## 5. Diamond Import (Bulk)

### Upload File for Import
- **Method:** `POST`
- **URL:** `/diamonds/import/upload`
- **Body:** `form-data`
    - `file`: .xlsx or .csv

### Get Data Preview
Fetch mapping results before confirming import.
- **Method:** `GET`
- **URL:** `/diamonds/import/preview/:sessionId`

### Confirm Import
Commit the previewed data to the main Diamonds collection.
- **Method:** `POST`
- **URL:** `/diamonds/import/confirm/:sessionId`

### Get Session Details
- **Method:** `GET`
- **URL:** `/diamonds/import/session/:sessionId`

### Cancel Import
- **Method:** `POST`
- **URL:** `/diamonds/import/cancel/:sessionId`

### Get Import History
Retrieves a history of all bulk imports.
- **Method:** `GET`
- **URL:** `/diamonds/import/history`
- **Auth:** Bearer Token (Admin required)

---

## 6. Orders Module

### Create Order from Inquiry
Creates an order from an existing inquiry (Admin only).
- **Method:** `POST`
- **URL:** `/admin/orders/from-inquiry`
- **Auth:** Bearer Token (Admin required)
- **Body (JSON):**
```json
{
    "inquiryId": "inquiry_id_here",
    "items": [
        {
            "diamondId": "diamond_id_here",
            "pricePerCarat": 5000,
            "finalPrice": 25000
        }
    ]
}
```

### Get Orders
Retrieves a list of all orders with filtering and pagination (Admin only).
- **Method:** `GET`
- **URL:** `/admin/orders`
- **Auth:** Bearer Token (Admin required)
- **Query Params:**
    - `page`: Page number (Default: 1)
    - `limit`: Items per page (Default: 10, Max: 100)
    - `search`: Keyword search (Optional)
    - `sortBy`: Sort field (Default: "soldAt")
    - `sortOrder`: "asc" or "desc" (Default: "desc")
    - `startDate`: Filter by start date (ISO 8601 format, Optional)
    - `endDate`: Filter by end date (ISO 8601 format, Optional)

### Get Orders by Inquiry ID
Retrieves all orders associated with a specific inquiry (Admin only).
- **Method:** `GET`
- **URL:** `/admin/orders/:inquiryId`
- **Auth:** Bearer Token (Admin required)

### Upload Invoice
Uploads an invoice file for a specific order (Admin only).
- **Method:** `POST`
- **URL:** `/admin/orders/:orderId/invoice`
- **Auth:** Bearer Token (Admin required)
- **Body:** `form-data`
    - `invoice`: file (PDF, image, etc.)

### Update Invoice
Updates an existing invoice for a specific order (Admin only).
- **Method:** `PUT`
- **URL:** `/admin/orders/:orderId/invoice`
- **Auth:** Bearer Token (Admin required)
- **Body:** `form-data`
    - `invoice`: file (PDF, image, etc.)

### Resolve Issue
Resolves a reported issue for a specific order (Admin only).
- **Method:** `PATCH`
- **URL:** `/admin/orders/:orderId/resolve`
- **Auth:** Bearer Token (Admin required)

### Cancel Order
Cancels a specific order (Admin only).
- **Method:** `PATCH`
- **URL:** `/admin/orders/:orderId/cancel`
- **Auth:** Bearer Token (Admin required)

---

## 7. Saved Searches Module

### Create Saved Search
Saves a diamond search filter configuration for quick access.
- **Method:** `POST`
- **URL:** `/saved-searches`
- **Auth:** Bearer Token required
- **Body (JSON):**
```json
{
    "name": "My Favorite Search",
    "filters": {
        "shape": ["ROUND", "PRINCESS"],
        "color": ["D", "E", "F"],
        "clarity": ["IF", "VVS1"],
        "caratMin": 1.0,
        "caratMax": 3.0,
        "priceMin": 5000,
        "priceMax": 50000,
        "lab": ["GIA"],
        "location": ["New York", "Mumbai"]
    },
    "isDefault": false
}
```

### Get Saved Searches
Retrieves all saved searches for the authenticated user.
- **Method:** `GET`
- **URL:** `/saved-searches`
- **Auth:** Bearer Token required

### Get Single Saved Search
Retrieves details of a specific saved search.
- **Method:** `GET`
- **URL:** `/saved-searches/:savedSearchId`
- **Auth:** Bearer Token required

### Update Saved Search
Updates an existing saved search.
- **Method:** `PATCH`
- **URL:** `/saved-searches/:savedSearchId`
- **Auth:** Bearer Token required
- **Body (JSON):**
```json
{
    "name": "Updated Search Name",
    "filters": {
        "shape": ["EMERALD"],
        "caratMin": 2.0
    },
    "isDefault": true
}
```

### Delete Saved Search
Deletes a saved search.
- **Method:** `DELETE`
- **URL:** `/saved-searches/:savedSearchId`
- **Auth:** Bearer Token required

---

## 8. Inquiry Basket Module

### Add to Basket
Adds a diamond to the inquiry basket.
- **Method:** `POST`
- **URL:** `/inquiry-basket`
- **Auth:** Bearer Token required
- **Body (JSON):**
```json
{
    "diamondId": "diamond_id_here",
    "quantity": 1
}
```

### Get Basket
Retrieves the current user's inquiry basket.
- **Method:** `GET`
- **URL:** `/inquiry-basket`
- **Auth:** Bearer Token required

### Remove from Basket
Removes a specific diamond from the basket.
- **Method:** `DELETE`
- **URL:** `/inquiry-basket/:diamondId`
- **Auth:** Bearer Token required

### Clear Basket
Removes all items from the basket.
- **Method:** `DELETE`
- **URL:** `/inquiry-basket/clear`
- **Auth:** Bearer Token required

### Update Quantity
Increases or decreases the quantity of a diamond in the basket.
- **Method:** `PATCH`
- **URL:** `/inquiry-basket/quantity`
- **Auth:** Bearer Token required
- **Body (JSON):**
```json
{
    "diamondId": "diamond_id_here",
    "action": "increase"
}
```
Note: `action` can be either "increase" or "decrease"

### Get Recommended Diamonds
Retrieves diamond recommendations based on basket contents.
- **Method:** `GET`
- **URL:** `/inquiry-basket/recommendations`
- **Auth:** Bearer Token required

---

## 9. Wishlist Module

### Toggle Wishlist
Adds or removes a diamond from the user's wishlist.
- **Method:** `POST`
- **URL:** `/wishlist/toggle`
- **Auth:** Bearer Token required
- **Body (JSON):**
```json
{
    "diamondId": "diamond_id_here"
}
```

### Get Wishlist
Retrieves all diamonds in the user's wishlist.
- **Method:** `GET`
- **URL:** `/wishlist`
- **Auth:** Bearer Token required

---

## 10. User Orders Module

### Get User Orders
Retrieves a paginated list of orders for the authenticated user.
- **Method:** `GET`
- **URL:** `/user/orders`
- **Auth:** Bearer Token required
- **Query Params:**
    - `page`: Page number (Default: 1)
    - `limit`: Items per page (Default: 10)

### Get User Order Details
Retrieves detailed information about a specific order for the authenticated user.
- **Method:** `GET`
- **URL:** `/user/orders/:orderId`
- **Auth:** Bearer Token required

### Raise Issue
Reports an issue for a specific order.
- **Method:** `POST`
- **URL:** `/user/orders/issues`
- **Auth:** Bearer Token required
- **Body (JSON):**
```json
{
    "orderId": "order_id_here",
    "message": "Problem with the diamond clarity."
}
```

---

## 11. User Dashboard Module

### Get User Dashboard
Retrieves overview data for the user dashboard.
- **Method:** `GET`
- **URL:** `/user/dashboard`
- **Auth:** Bearer Token required
- **Query Params:**
    - `limit`: Number of items to return (Default: 4)


---

## Error Responses

All error responses follow a consistent format:

```json
{
    "success": false,
    "message": "Error message describing what went wrong",
    "error": "ERROR_CODE",
    "statusCode": 400
}
```

### Common Error Codes

- `400` - Bad Request (Invalid input data)
- `401` - Unauthorized (Missing or invalid token)
- `403` - Forbidden (Insufficient permissions)
- `404` - Not Found (Resource doesn't exist)
- `409` - Conflict (Duplicate resource)
- `422` - Unprocessable Entity (Validation error)
- `500` - Internal Server Error

---

## Status Codes

### HTTP Status Codes Used

- `200 OK` - Request succeeded
- `201 Created` - Resource created successfully
- `204 No Content` - Request succeeded with no response body
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Authentication required or failed
- `403 Forbidden` - Authenticated but not authorized
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource conflict (e.g., duplicate)
- `422 Unprocessable Entity` - Validation failed
- `500 Internal Server Error` - Server error

### Diamond Availability Status

- `AVAILABLE` - Diamond is available for purchase
- `ON_MEMO` - Diamond is on memo (reserved)
- `SOLD` - Diamond has been sold
- `RESERVED` - Diamond is reserved

### Inquiry Status

- `PENDING` - Inquiry submitted, awaiting review
- `IN_REVIEW` - Admin is reviewing the inquiry
- `APPROVED` - Inquiry approved
- `REJECTED` - Inquiry rejected
- `COMPLETED` - Inquiry completed

### Business Types

- `RETAILER` - Retail business
- `WHOLESALER` - Wholesale business
- `MANUFACTURER` - Manufacturing business
- `BROKER` - Brokerage business

---

## Notes

- All date/time values are in ISO 8601 format
- File uploads use `multipart/form-data` encoding
- Maximum file size for uploads: Check server configuration
- Pagination defaults: `page=1`, `limit=10`
- All prices are in USD unless specified otherwise
- Diamond weights (carat) are in decimal format

---

## Support

For API support or questions, please contact the development team.
