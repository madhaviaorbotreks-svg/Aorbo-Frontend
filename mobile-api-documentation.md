# Mobile API Documentation

## Overview

This document lists all available mobile APIs for the Arobo Trekking Platform. The APIs are designed for customer-facing mobile applications with phone-based authentication.

**Base URL:** `http://localhost:5000/api/v1`

---

## 🔐 Authentication

### Customer Authentication

- **Method:** Phone-based OTP authentication
- **Middleware:** `authenticateCustomer`
- **Token:** Bearer token in Authorization header

---

## 📋 API Endpoints

### 🏔️ Trek Management

#### Get All Active Treks

- **Endpoint:** `GET /treks`
- **Authentication:** Not required
- **Description:** Get all active treks with basic information
- **Query Parameters:**
  - `destination_id` (optional): Filter by destination
  - `city_id` (optional): Filter by city
  - `start_date` (optional): Filter by start date
- **Response:** List of treks with ratings, pricing, and vendor info

#### Get Trek Details

- **Endpoint:** `GET /treks/:id`
- **Authentication:** Not required
- **Description:** Get complete trek details including stages, accommodations, and images
- **Query Parameters:**
  - `start_date` (optional): Get batch info for specific date
  - `batch_id` (optional): Get specific batch details and filter trek stages by batch
  - `city_id` (optional): Filter boarding point stages by city (only shows matching boarding point + all non-boarding points)
- **Response:** Complete trek data with all related information

**Note:** When `batch_id` is provided, the `trek_stages` will be filtered to show only stages belonging to that specific batch. When `city_id` is provided, the `trek_stages` will be filtered as follows:

- Only the boarding point stage (`is_boarding_point: true`) matching the specified `city_id` will be included
- All other non-boarding point stages (`is_boarding_point: false`) will be included regardless of city
- This allows mobile apps to show relevant boarding information for the user's city while maintaining complete trek itinerary

**Example:**

- `GET /api/v1/treks/16?batch_id=27&city_id=1` will return:
  - Only trek stages belonging to batch_id=27
  - Only the boarding point stage for city_id=1 (if it belongs to batch_id=27)
  - All other trek stages for batch_id=27 (destinations, activities, etc.)
- `GET /api/v1/treks/16?batch_id=27` (without city_id) will return all trek stages for batch_id=27 including all boarding points
- `GET /api/v1/treks/16` (without batch_id) will return all trek stages for all batches

#### Get Trek Batches

- **Endpoint:** `GET /treks/:id/batches`
- **Authentication:** Not required
- **Description:** Get available batches for a specific trek
- **Response:** List of batches with availability and pricing

#### Get Trek Reviews

- **Endpoint:** `GET /treks/:id/reviews`
- **Authentication:** Not required
- **Description:** Get paginated reviews for a trek
- **Query Parameters:**
  - `page` (optional): Page number (default: 1)
  - `limit` (optional): Items per page (default: 10)
- **Response:** Paginated reviews with customer information

#### Get Trek Ratings

- **Endpoint:** `GET /treks/:id/ratings`
- **Authentication:** Not required
- **Description:** Get detailed rating breakdown for a trek
- **Response:** Overall rating, category ratings, and individual ratings

---

### 🚨 Issue Reporting

#### Submit Issue Report

- **Endpoint:** `POST /issues/submit`
- **Authentication:** Not required
- **Description:** Submit an issue report from mobile app
- **Request Body:**
  ```json
  {
    "name": "string",
    "phone_number": "string",
    "email": "string", 
    "booking_id": "integer",
    "issue_type": "accommodation_issue|trek_services_issue|transportation_issue|other",
    "issue_category": "drunken_driving|rash_unsafe_driving|sexual_harassment|verbal_abuse_assault|others",
    "description": "string"
  }
  ```
- **Response:** Issue report confirmation with issue ID and status
- **Validation:** All fields except `issue_category` and `description` are required

#### Get Issue Report

- **Endpoint:** `GET /issues/:id`
- **Authentication:** Not required
- **Description:** Get issue report details by ID
- **Response:** Complete issue report information with booking details

#### Get Issues by Booking

- **Endpoint:** `GET /issues/booking/:booking_id`
- **Authentication:** Not required
- **Description:** Get all issue reports for a specific booking/TIN
- **Response:** List of issue reports for the booking

---

### 👤 Customer Authentication

#### Firebase Verification

- **Endpoint:** `POST /customer/auth/firebase-verify`
- **Authentication:** Not required
- **Description:** Verify customer using Firebase authentication
- **Request Body:** Firebase token
- **Response:** Customer authentication token

#### Get Customer Profile

- **Endpoint:** `GET /customer/auth/profile`
- **Authentication:** Required
- **Description:** Get current customer profile information
- **Response:** Customer profile data

#### Update Customer Profile

- **Endpoint:** `PUT /customer/auth/profile`
- **Authentication:** Required
- **Description:** Update customer profile information
- **Request Body:** Profile update data
- **Response:** Updated profile information

---

### 📚 Booking Management

#### Create New Booking

- **Endpoint:** `POST /customer/bookings`
- **Authentication:** Required
- **Description:** Create a new trek booking
- **Request Body:**

```json
{
  "trek_id": 3,
  "batch_id": 4,
  "coupon_id": 2,
  "special_requests": "Vegetarian meals preferred",
  "booking_source": "mobile",
  "travelers": [
    {
      "id": 1,
      "name": "John Doe",
      "age": 25,
      "gender": "male",
      "is_primary": true,
      "special_requirements": "Allergic to nuts",
      "accommodation_preference": "single",
      "meal_preference": "veg"
    },
    {
      "name": "Jane Doe",
      "age": 23,
      "gender": "female",
      "is_primary": false,
      "special_requirements": null,
      "accommodation_preference": "shared",
      "meal_preference": "veg"
    }
  ]
}
```

- **Response:** Created booking information
- **Example Response:**

```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "id": 15,
    "customer_id": 5,
    "trek_id": 3,
    "batch_id": 4,
    "vendor_id": 1,

    "coupon_id": 2,
    "total_travelers": 2,
    "total_amount": 24000,
    "discount_amount": 2400,
    "final_amount": 21600,
    "status": "pending",
    "payment_status": "pending",
    "booking_date": "2025-08-06T07:10:00.000Z",
    "special_requests": "Vegetarian meals preferred",
    "booking_source": "mobile",
    "created_at": "2025-08-06T07:10:00.000Z",
    "updated_at": "2025-08-06T07:10:00.000Z",
    "trek": {
      "id": 3,
      "title": "Goa Adventure",
      "base_price": 12000
    },
    "bookingTravelers": [
      {
        "id": 1,
        "traveler": {
          "id": 5,
          "name": "John Doe",
          "age": 25,
          "gender": "male"
        },
        "is_primary": true,
        "special_requirements": "Allergic to nuts",
        "accommodation_preference": "single",
        "meal_preference": "veg"
      }
    ]
  }
}
```

#### Create Trek Order

- **Endpoint:** `POST /customer/bookings/create-trek-order`
- **Authentication:** Required
- **Description:** Create payment order for trek booking
- **Request Body:**

```json
{
  "trekId": 3,
  "batchId": 4,
  "travelers": [
    {
      "name": "John Doe",
      "age": 25,
      "gender": "male"
    },
    {
      "name": "Jane Doe",
      "age": 23,
      "gender": "female"
    }
  ],
  "finalAmount": 24000,
  "couponCode": "SAVE10"
}
```

- **Response:** Payment order information
- **Example Response:**

```json
{
  "success": true,
  "message": "Order created successfully",
  "order": {
    "id": "order_1234567890",
    "entity": "order",
    "amount": 21600,
    "amount_paid": 0,
    "amount_due": 21600,
    "currency": "INR",
    "receipt": "trek_3_1754444400000",
    "status": "created",
    "attempts": 0,
    "notes": [],
    "created_at": 1754444400
  }
}
```

#### Verify Payment

- **Endpoint:** `POST /customer/bookings/verify-payment`
- **Authentication:** Required
- **Description:** Verify payment for booking and create booking record
- **Request Body:**

```json
{
  "orderId": "order_1234567890",
  "paymentId": "pay_1234567890",
  "signature": "razorpay_signature_hash",
  "trekId": 3,
  "batchId": 4,
  "travelers": [
    {
      "name": "John Doe",
      "age": 25,
      "gender": "male"
    },
    {
      "name": "Jane Doe",
      "age": 23,
      "gender": "female"
    }
  ],
  "finalAmount": 21600,
  "city_id": 1,
  "couponCode": "SAVE10",
  "specialRequests": "Vegetarian meals preferred"
}
```

- **Response:** Payment verification result and created booking
- **Example Response:**

```json
{
  "success": true,
  "message": "Booking created successfully with payment",
  "data": {
    "id": 15,
    "customer_id": 5,
    "trek_id": 3,
    "batch_id": 4,
    "vendor_id": 1,
    "city_id": 1,
    "status": "confirmed",
    "payment_status": "completed",
    "total_travelers": 2,
    "total_amount": 24000,
    "discount_amount": 2400,
    "final_amount": 21600,
    "booking_date": "2025-08-06T07:10:00.000Z",
    "special_requests": "Vegetarian meals preferred",
    "created_at": "2025-08-06T07:10:00.000Z",
    "updated_at": "2025-08-06T07:10:00.000Z",
    "trek": {
      "id": 3,
      "title": "Goa Adventure",
      "base_price": 12000,
      "destinationData": {
        "id": 1,
        "name": "Goa"
      }
    },
    "batch": {
      "id": 4,
      "start_date": "2025-08-07",
      "end_date": "2025-08-11",
      "capacity": 15,
      "booked_slots": 2,
      "available_slots": 13
    },
    "city": {
      "id": 1,
      "cityName": "Panaji"
    },
    "travelers": [
      {
        "id": 1,
        "booking_id": 15,
        "traveler_id": 1,
        "is_primary": true,
        "traveler": {
          "id": 1,
          "name": "John Doe",
          "age": 25,
          "gender": "male"
        }
      }
    ]
  },
  "payment": {
    "orderId": "order_1234567890",
    "paymentId": "pay_1234567890",
    "amount": 21600,
    "status": "captured"
  }
}
```

#### Get Customer Bookings

- **Endpoint:** `GET /customer/bookings`
- **Authentication:** Required
- **Description:** Get all bookings for current customer
- **Query Parameters:**
  - `status` (optional): Filter by booking status
  - `page` (optional): Page number
  - `limit` (optional): Items per page
- **Response:** Paginated list of customer bookings

#### Get Booking Details

- **Endpoint:** `GET /customer/bookings/:id`
- **Authentication:** Required
- **Description:** Get detailed information for a specific booking
- **Response:** Complete booking details with trek and traveler information

#### Cancel Booking

- **Endpoint:** `PUT /customer/bookings/:id/cancel`
- **Authentication:** Required
- **Description:** Cancel a customer booking
- **Request Body:** Cancellation reason (optional)
- **Response:** Cancellation confirmation

---

### 👥 Traveler Management

#### Get Travelers

- **Endpoint:** `GET /customer/travelers`
- **Authentication:** Required
- **Description:** Get all travelers for current customer
- **Response:** List of travelers

#### Create Traveler

- **Endpoint:** `POST /customer/travelers`
- **Authentication:** Required
- **Description:** Add a new traveler to customer account
- **Request Body:** Traveler information (name, age, gender, etc.)
- **Response:** Created traveler information

#### Get Traveler Details

- **Endpoint:** `GET /customer/travelers/:id`
- **Authentication:** Required
- **Description:** Get detailed information for a specific traveler
- **Response:** Complete traveler details

#### Update Traveler

- **Endpoint:** `PUT /customer/travelers/:id`
- **Authentication:** Required
- **Description:** Update traveler information
- **Request Body:** Updated traveler data
- **Response:** Updated traveler information

#### Delete Traveler

- **Endpoint:** `DELETE /customer/travelers/:id`
- **Authentication:** Required
- **Description:** Remove a traveler from customer account
- **Response:** Deletion confirmation

#### Get Traveler Bookings

- **Endpoint:** `GET /customer/travelers/:id/bookings`
- **Authentication:** Required
- **Description:** Get all bookings for a specific traveler
- **Response:** List of bookings for the traveler

---

### 🎫 Coupon Management

#### Get Available Coupons

- **Endpoint:** `GET /coupons/available`
- **Authentication:** Not required
- **Description:** Get all available coupons for customers
- **Response:** List of available coupons

#### Validate Coupon

- **Endpoint:** `POST /coupons/validate`
- **Authentication:** Not required
- **Description:** Validate a coupon code
- **Request Body:** Coupon code and booking details
- **Response:** Coupon validation result

#### Apply Coupon

- **Endpoint:** `POST /coupons/apply`
- **Authentication:** Not required
- **Description:** Apply a coupon to a booking
- **Request Body:** Coupon code and booking information
- **Response:** Applied coupon details

#### Get Customer Coupons

- **Endpoint:** `GET /coupons/customer/:customer_id`
- **Authentication:** Not required
- **Description:** Get coupons assigned to a specific customer
- **Response:** List of customer coupons

---

### 🗺️ Location Management

#### States

##### Get All States

- **Endpoint:** `GET /states`
- **Authentication:** Not required
- **Description:** Get all available states
- **Response:** List of states

##### Search States

- **Endpoint:** `GET /states/search`
- **Authentication:** Not required
- **Description:** Search states by name
- **Query Parameters:**
  - `q` (required): Search query
- **Response:** Matching states

##### Get Popular States

- **Endpoint:** `GET /states/popular`
- **Authentication:** Not required
- **Description:** Get popular states
- **Response:** List of popular states

##### Get States by Region

- **Endpoint:** `GET /states/region/:region`
- **Authentication:** Not required
- **Description:** Get states by region
- **Response:** States in the specified region

##### Get State by ID

- **Endpoint:** `GET /states/:id`
- **Authentication:** Not required
- **Description:** Get specific state details
- **Response:** State information

#### Cities

##### Get All Cities

- **Endpoint:** `GET /cities`
- **Authentication:** Not required
- **Description:** Get all available cities
- **Response:** List of cities

##### Get Popular Cities

- **Endpoint:** `GET /cities/popular`
- **Authentication:** Not required
- **Description:** Get popular cities
- **Response:** List of popular cities

##### Get Cities by State

- **Endpoint:** `GET /cities/state/:stateId`
- **Authentication:** Not required
- **Description:** Get cities in a specific state
- **Response:** Cities in the specified state

##### Get City by ID

- **Endpoint:** `GET /cities/:id`
- **Authentication:** Not required
- **Description:** Get specific city details
- **Response:** City information

#### Destinations

##### Get All Destinations

- **Endpoint:** `GET /destinations`
- **Authentication:** Not required
- **Description:** Get all available destinations
- **Response:** List of destinations

##### Get Popular Destinations

- **Endpoint:** `GET /destinations/popular`
- **Authentication:** Not required
- **Description:** Get popular destinations
- **Response:** List of popular destinations

##### Get Destinations by State

- **Endpoint:** `GET /destinations/state/:state`
- **Authentication:** Not required
- **Description:** Get destinations in a specific state
- **Response:** Destinations in the specified state

##### Get Destination by ID

- **Endpoint:** `GET /destinations/:id`
- **Authentication:** Not required
- **Description:** Get specific destination details
- **Response:** Destination information

---

## 📋 Request Body Specifications

### Booking Request Fields

#### Required Fields

- **trek_id** (integer): ID of the trek to book
- **batch_id** (integer): ID of the specific batch/date
- **travelers** (array): Array of traveler objects (minimum 1)

#### Optional Fields

- **coupon_id** (integer): ID of coupon to apply
- **special_requests** (string): Special requests or notes
- **booking_source** (string): Source of booking (default: "mobile")

### Traveler Object Structure

#### Required Fields

- **name** (string): Full name of traveler
- **age** (integer): Age of traveler (1-120)
- **gender** (enum): "male", "female", or "other"

#### Optional Fields

- **id** (integer): Existing traveler ID (if updating)
- **is_primary** (boolean): Whether this is the primary contact (default: false)
- **special_requirements** (string): Special requirements or allergies
- **accommodation_preference** (enum): "single", "shared", "family", or "any" (default: "any")
- **meal_preference** (enum): "veg", "non_veg", "vegan", or "jain" (default: "veg")

### Order Creation Fields

#### Required Fields

- **trekId** (integer): ID of the trek
- **batchId** (integer): ID of the batch
- **travelers** (array): Array of traveler objects
- **finalAmount** (number): Final amount after discounts

#### Optional Fields

- **couponCode** (string): Coupon code to apply

### Payment Verification Fields

#### Required Fields

- **orderId** (string): The Razorpay order ID received from create-order endpoint
- **paymentId** (string): The Razorpay payment ID received after successful payment
- **signature** (string): The Razorpay signature for payment verification
- **trekId** (integer): ID of the trek being booked
- **batchId** (integer): ID of the specific batch/date
- **travelers** (array): Array of traveler objects (same structure as booking)
- **finalAmount** (number): Final amount after discounts (in paise for Razorpay)
- **city_id** (integer): ID of the city for boarding point location

#### Optional Fields

- **couponCode** (string): Coupon code applied (if any)
- **specialRequests** (string): Special requests or notes

### ⚠️ Important Notes

- **Pickup Point**: The `pickup_point_id` field is not available in the current Booking model
- **Field Names**: The API uses `total_amount` instead of `base_amount` in responses
- **Association Names**: Travelers are returned under `bookingTravelers` key in responses
- **Model Mismatch**: Controllers may reference fields not present in models (e.g., pickup_point_id)

## 📊 Response Format

### Success Response

```json
{
  "success": true,
  "data": {...},
  "message": "Operation successful"
}
```

### Error Response

```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error information (development only)"
}
```

### Paginated Response

```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalCount": 50
  }
}
```

---

## 🔧 Authentication Headers

### For Protected Routes

```
Authorization: Bearer <customer_token>
Content-Type: application/json
```

### For Public Routes

```
Content-Type: application/json
```

---

## 📱 Mobile App Integration

### Key Features

- ✅ **Phone-based Authentication** - Secure customer login
- ✅ **Real-time Booking** - Instant booking creation and payment
- ✅ **Traveler Management** - Add/edit/remove travelers
- ✅ **Coupon System** - Apply and validate discounts
- ✅ **Location Services** - State, city, and destination data
- ✅ **Complete Trek Information** - Stages, accommodations, images
- ✅ **Review & Rating System** - Customer feedback
- ✅ **Payment Integration** - Secure payment processing

### Data Structure Updates

- ✅ **Removed deprecated fields** - category, short_description, other_policies
- ✅ **Updated field mappings** - stage_name, means_of_transport, date_time
- ✅ **Enhanced related data** - trek_stages, accommodations, itinerary_items
- ✅ **City associations** - Proper city data in trek stages

---

## 🚀 API Version Information

- **Version:** 1.0.0
- **Name:** Arobo Trekking Platform API v1 - Mobile Application API
- **Description:** Customer-centric API for mobile booking application with phone-based authentication
- **Environment:** Development/Production ready
- **Last Updated:** August 2025
