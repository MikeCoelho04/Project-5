# Cozy Corner — Order Tracking App (HTML, CSS & JavaScript)

This project is an **Order Tracking App** built using **only HTML, CSS, and JavaScript** (no frameworks).  
It simulates a restaurant website where users can select products, place an order, and track its status in real time.

> ⚠️ Demo mode note  
> To make the tracking easy to test, the project uses the rule:  
> **1 minute = 1 second**  
> (e.g. an estimated time of 10 minutes will take ~10 seconds in the tracking flow).

---

## Project Goal

The main objective of this project is to demonstrate:

- Asynchronous flows using **Promises**

The full user flow is:

1. User selects products from the menu
2. Adds products to the cart and adjusts quantities
3. Selects a delivery zone
4. The app calculates an estimated delivery time
5. User finalizes the order
6. A tracking modal opens and updates automatically:
   - **Order Received**
   - **Being prepared**
   - **Ready**
   - **On the way**
   - **Delivered**
7. The user can view:
   - Active orders
   - Full order history
   - Tracking for any specific order

---

## Core Features

### Menu & Products
- Products are rendered dynamically
- Each product includes:
  - `id`
  - `name`
  - `price`
  - `type` (starter / main course / drink)
  - `time` (base preparation time)

### Cart Management
- Add items to the cart
- Increase / decrease quantities
- Automatic removal when quantity drops below 1
- Automatic recalculation of:
  - Subtotal
  - Delivery fee
  - Total price

---

## Delivery Zones

The delivery zone directly affects delivery time and price:

| Zone      | Delivery Time | Fee  |
|-----------|---------------|------|
| Nearby    | 5 min         | 1.00 € |
| Medium    | 10 min        | 2.00 € |
| Far away  | 15 min        | 3.00 € |

Changing the delivery zone:
- Updates explanatory UI text
- Recalculates total estimated time

---

## Time Estimation Logic

### Total Time Formula

Total Time = Preparation Time + Delivery Time

### Preparation Time Rules

1. The **longest product preparation time** in the cart is used as a base.
2. Extra time is added if more than **4 items of the same type** are ordered:

| Product Type | Extra Time (per item above 4) |
|--------------|-------------------------------|
| Starter      | +3 min |
| Main course  | +5 min |
| Drink        | +1 min |

Example:  
7 starters → `(7 - 4) × 3 = 9 extra minutes`

## Orders Data Structure

All orders are stored in an array in memory:

```js
{
  orderNumber: "123456",
  orderStatus: "Being prepared",
  totalArticles: 5,
  typeOfDelivery: "Medium",
  totalTime: 22,
  articles: [
    { name: "Burger", quantity: 2, time: 8 },
    { name: "Soda", quantity: 1, time: 2 }
  ]
}

```

1. orderNumber is generated randomly
2. articles is a snapshot of the cart at checkout
3. Orders persist during the session (not after refresh)

## Automatic Order Tracking (Promises)
Order tracking is simulated using Promises and setTimeout.
Tracking stages:
1. Order Received (immediate)
2. Being prepared (+2s)
3. Ready (+preparationTime × 1000)
4. On the way (+2s)
5. Delivered (+deliveryTime × 1000)

