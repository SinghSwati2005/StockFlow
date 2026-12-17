# API Documentation

## Overview

The project uses JSON Server as a mock REST API. Its data is stored in `mock-api/db.json`.

**Local base URL:** `http://localhost:3000`  
**Configured start command:** `json-server --watch db.json --port 3000`

Start the API from the `mock-api` directory:

```bash
npm install
npm start
```

## Resources in `db.json`

The database contains these top-level resources:

| Resource | Purpose |
|---|---|
| `products` | Product records |
| `categories` | Product categories |
| `inventoryMovements` | Stock movement history |

JSON Server exposes routes using the resource names in the JSON file. These default routes do **not** include an `/api` prefix.

## Products

| Method | Endpoint | Description |
|---|---|---|
| GET | `/products` | Retrieve all products |
| GET | `/products/:id` | Retrieve one product |
| POST | `/products` | Create a product |
| PUT | `/products/:id` | Replace/update a product record |
| PATCH | `/products/:id` | Partially update a product record |
| DELETE | `/products/:id` | Delete a product |

Product records in the supplied mock data use fields including `id`, `name`, `sku`, `categoryId`, `description`, `price`, `quantity`, `image` and `status`.

## Categories

| Method | Endpoint | Description |
|---|---|---|
| GET | `/categories` | Retrieve all categories |
| GET | `/categories/:id` | Retrieve one category |
| POST | `/categories` | Create a category |
| PUT | `/categories/:id` | Replace/update a category record |
| PATCH | `/categories/:id` | Partially update a category record |
| DELETE | `/categories/:id` | Delete a category |

Category records in the supplied mock data use fields including `id`, `name`, `description` and `status`.

## Inventory movements

| Method | Endpoint | Description |
|---|---|---|
| GET | `/inventoryMovements` | Retrieve inventory movement history |
| GET | `/inventoryMovements/:id` | Retrieve one inventory movement |
| POST | `/inventoryMovements` | Create an inventory movement record |
| PUT | `/inventoryMovements/:id` | Replace/update an inventory movement record |
| PATCH | `/inventoryMovements/:id` | Partially update an inventory movement record |
| DELETE | `/inventoryMovements/:id` | Delete an inventory movement record |

The supplied movement records include fields such as `id`, `productId`, `type`, `quantity`, `previousStock`, `newStock`, `note` and `date`.

## Example requests

Retrieve products:

```http
GET http://localhost:3000/products
```

Retrieve a single product:

```http
GET http://localhost:3000/products/1
```

Retrieve categories:

```http
GET http://localhost:3000/categories
```

Retrieve inventory movement history:

```http
GET http://localhost:3000/inventoryMovements
```

## Notes

- These are the default routes provided by JSON Server based on the resource names in `db.json`.
- The configured JSON Server command does not create custom routes such as `/api/products` or `/api/inventory/adjust` by itself.
- A stock adjustment workflow can involve updating the relevant product's `quantity` and recording the movement in `inventoryMovements`. The exact request sequence is determined by the client application's API service implementation.
- Keep the API base URL in each client application's configuration consistent with the environment where JSON Server is running. For a physical phone or some emulators, use a host address reachable from that device instead of `localhost`.
