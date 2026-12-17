# Product & Inventory Management Application

**Technical assessment:** MR2K Solutions LLP – React.js & React Native  
**Project type:** Web and mobile product/inventory management application

## Overview

This project contains two client applications for managing products, categories and inventory:

- A responsive web application built with React.js.
- A mobile application built with React Native.
- A mock REST API powered by JSON Server.

The assessment permits the use of a mock REST API or JSON Server in place of a production backend.

## Features

### Dashboard
- Product and category summaries.
- Inventory overview and low-stock information.
- Recent product information.

### Product management
- View the product list and product details.
- Add, edit and delete products.
- Search products and filter by category.
- Maintain product information such as name, SKU, category, description, price, quantity, image and status.

### Category management
- View and manage product categories.
- Add, edit and delete categories.
- Search categories.

### Inventory management
- View product stock information.
- Add or reduce stock.
- View inventory movement history.
- Apply validation to stock adjustments.

### Application experience
- Login interface.
- Web and mobile navigation.
- Form validation and user feedback.
- Loading, empty and error states.

## Technology

- React.js
- React Native
- JavaScript
- React Hooks
- React Router (web)
- React Navigation (mobile)
- JSON Server (mock REST API)
- npm

## Project structure

```text
MRK2/
├── mock-api/
│   ├── db.json
│   └── package.json
├── react-native-mobile/
│   └── ...
├── react-web/
│   └── react-web/
│       └── ...
├── screenshots/
├── README.md
└── API_DOCUMENTATION.md
```

The `screenshots/` directory is intended for screenshots of the completed web and mobile applications.

## Prerequisites

- Node.js and npm.
- A compatible browser for the web application.
- Expo Go or an Android/iOS emulator for running the mobile application, depending on the project's configured Expo setup.

## Setup and execution

Run each application in a separate terminal. Start the mock API before launching either client.

### 1. Mock API

```bash
cd mock-api
npm install
npm start
```

The configured JSON Server command starts the API on port `3000` and watches `db.json`.

Base URL:

```text
http://localhost:3000
```

### 2. Web application

```bash
cd react-web/react-web
npm install
npm run dev
```

Open the local URL printed by the development server. If this project uses a different start script, use the script listed under `scripts` in this folder's `package.json`.

### 3. Mobile application

```bash
cd react-native-mobile
npm install
npx expo start
```

Follow the Expo CLI instructions to open the application on an emulator or a compatible device. Ensure the API base URL configured in the mobile application's API service can be reached from that device or emulator; `localhost` on a physical phone refers to the phone itself, not the development computer.

## API configuration

The mock API data is stored in `mock-api/db.json`. The top-level JSON resources are `products`, `categories` and `inventoryMovements`. The default JSON Server routes are documented in [API_DOCUMENTATION.md](./API_DOCUMENTATION.md).

## Screenshots

Add the screenshots you captured to the `screenshots/` folder before submission. Suggested filenames:

```text
screenshots/
├── web-dashboard.png
├── web-products.png
├── web-product-details.png
├── web-categories.png
├── web-inventory.png
├── mobile-dashboard.png
├── mobile-products.png
├── mobile-product-details.png
├── mobile-categories.png
└── mobile-inventory.png
```

Only include screenshots that correspond to screens present in the submitted applications.

## Submission contents

- Complete React.js web application source code.
- Complete React Native mobile application source code.
- Mock API source/configuration and `db.json`.
- README and API documentation.
- Screenshots of the completed applications.

