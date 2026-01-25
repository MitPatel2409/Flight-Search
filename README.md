# Flight Search Application

This is a simple flight search application built with Node.js, Express, EJS, and Tailwind CSS, integrating with SerpAPI's Google Flights endpoint.

## Features

-   Flight search (Round Trip / One Way)
-   Airport autocomplete for departure and arrival fields
-   Display of flight results with price insights
-   Quick sorting options (Cheapest, Shortest Duration, Lowest CO2, Shortest Layover, Lowest Stops)
-   Detailed amenity display for each flight leg

## Getting Started

Follow these instructions to set up and run the project locally.

### Prerequisites

Before you begin, ensure you have the following installed:

-   [Node.js](https://nodejs.org/en/download/) (LTS version recommended)
-   [npm](https://www.npmjs.com/get-npm) (comes with Node.js)
-   A [SerpAPI API Key](https://serpapi.com/users/sign_up)

### 1. Clone the Repository

First, clone this repository to your local machine:

```bash
git clone https://github.com/MitPatel2409/Flight-Search
cd Flight-Search
```

### 2. Install Dependencies

Navigate into your project directory and install the necessary Node.js packages:

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root of your project directory. This file will store your SerpAPI key and the port for your server.

```
# .env
SERPAPI_KEY="YOUR_SERPAPI_KEY_HERE"
PORT=3000
```

**Replace `"YOUR_SERPAPI_KEY_HERE"` with your actual SerpAPI API Key.**

### 4. Run the Application

Start the development server using the following command:

```bash
npm run dev
```

The application should now be running at `http://localhost:3000`.

### 5. Access the Application

Open your web browser and navigate to:

[http://localhost:3000](http://localhost:3000)

You can now use the flight search application.

---

## Project Structure

-   `server.js`: Main Express application entry point.
-   `routes/`: Defines API routes.
-   `controllers/`: Handles request logic and renders views.
-   `services/`: Contains business logic for API calls, data processing, etc.
-   `views/`: EJS templates for rendering HTML.

---

## Technologies Used

-   **Backend:** Node.js, Express.js
-   **Templating:** EJS
-   **Styling:** Tailwind CSS (via CDN)
-   **API Integration:** SerpAPI (Google Flights)
  
