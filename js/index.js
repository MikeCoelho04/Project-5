/**
 * 
 * ===================================
 * ORDER TRACKING APP - Main Script
 * ===================================
 * 
 * This script provides real-time updates on the processing and delivery of an order using promises.
 * It checks multiple criteria, such as the number of items in the cart, the number of items by type (main course, starter, drink, or dessert), the delivery zone, and the time assigned to each criterion.
 * 
 * KEY NOTE:
 * 
 * 1 minute = 1 second
 * 
 * Key Features:
 * - Real-time updates on the delivery status
 * - Individual tracking pop-ups to check the status of each order
 * - A pop-up displaying all active orders (non-delivered orders)
 * - A pop-up showing the order history (all processed orders)
 * - Within the Active Orders pop-up, the content updates automatically whenever an order’s status changes
 * 
 */

/* ============================================
IMPORTS
============================================ */

import { products, renderProducts } from './products.js'

renderProducts()

/* ============================================
DOM REFERENCES
============================================ */

const p = document.getElementById('default-text')
const cartItemHTML = document.getElementById('cart-items-container')
const completeOrderButton = document.getElementById('compelte-order-button')
const subtotalHTML = document.getElementById('items-total-price')
const totalHTML = document.getElementById('total-price')
const deliveryZones = document.getElementById('delivery-zone-options')
const deliveryFee = document.getElementById('delivery-fee')
const estimateDeliveryTime = document.getElementById('estimate-delivery-time')
const deliveryZoneComment = document.getElementById('delivery-zone-comment')
const orderStatusValue = document.getElementById('order-status-value')

/* ============================================
DATA/STATE
============================================ */

const deliverys = [
  {
    type: 'Nearby',
    price: '1.00',
    time: 5,
  },

  {
    type: 'Medium',
    price: '2.00',
    time: 10,
  },

  {
    type: 'Far away',
    price: '3.00',
    time: 15,
  }
]

let cart = []
let order = []
let deliveryTime = deliverys[1].time
let totalTimePreparation = 0
let totalTime = 0
let currentDisplayedOrderNumber = null
let trackingDots

/* ============================================
CART MANAGEMENT
============================================ */

function addToCart (product, quantity = 1) {

  const existingItem = cart.find(item => item.id === product.id)

  if(!existingItem) {

    cart.push({
      ...product,
      quantity: quantity,
      totalPrice: product.price,
    })

    renderCart ()

    calculateGlobalTime()

  } else {

    existingItem.quantity += quantity

    if (existingItem.quantity < 1) {

      cart = cart.filter(item => item.id !== existingItem.id)

      renderCart()

      calculateGlobalTime()

    } else {

      existingItem.totalPrice = Number(existingItem.price) * Number(existingItem.quantity)

    }

    renderCart ()

    calculateGlobalTime()

  }

  if(cart.length > 0) {
    updateDeliveryTexts ()
  } else {

    estimateDeliveryTime.innerText = 
    `Estimate: — min`

    deliveryFee.innerText = `—`

    deliveryZoneComment.innerHTML = `Add at least one item so we can calculate the preparation and delivery time.`
  }

}

function renderCart () {

  if(cartItemHTML.firstElementChild === p) {

    cartItemHTML.removeChild(p)

    completeOrderButton.removeAttribute('disabled')

  }

  cartItemHTML.innerHTML = null

  for(let i = 0; i < cart.length; i++) {

    const addContent =
    `
    <div class="cart-item" id="${cart[i].id}">

      <div class="cart-item-title">
        <p>${cart[i].name}</p>
        <span>⏱️ ~ ${cart[i].time} min • ${cart[i].type}</span>
      </div>

      <div class="cart-item-conf">
        <div class="number-input">
          <button class="btn-dec">−</button>
          <input type="number" min="1" value="${cart[i].quantity}" data-target="${cart[i].id}" data-id="${cart[i].id}">
          <button class="btn-inc">+</button>
        </div>
        <p class="item-price" data-target="${cart[i].id}">${Number(cart[i].totalPrice).toFixed(2)} €</p>
        <p>remover</p>
      </div>

    </div>
    `

    cartItemHTML.innerHTML += addContent
  }

  if(!cartItemHTML.hasChildNodes()) {
    cartItemHTML.appendChild(p)

    completeOrderButton.setAttribute('disabled', '')

  }

  subtotal()

  total()

}

function subtotal () {

  let subtotalPrice = 0

  subtotalHTML.innerHTML = null

  for(let i = 0; i < cart.length; i++) {

    subtotalPrice = Number(subtotalPrice) + Number(cart[i].totalPrice)

  }

  subtotalHTML.innerHTML = `${subtotalPrice.toFixed(2)} €`

}

function total () {

  let total = 0

  total = Number(subtotalHTML.innerText.replace(/ €/g, '')) + (Number(deliveryFee.innerText.replace(/ €/g, '')) || 0)

  
  totalHTML.innerText = `${Number(total).toFixed(2)} €`
}

/* ============================================
DELIVERY TIME AND FEES
============================================ */

function calculateGlobalTime () {

/**
 * 
 * Process:
 * orderIsBeingPrepared (depends on the type and quantity of products)
 * orderIsReadyForDelivery (default: 5s)
 * orderIsOnTheWay (5s, 10s, or 15s depending on the delivery address)
 * orderHasBeenDelivered (final stage)
 * 
 * Additional time for large orders, depending on the product type:
 * Starter: 3 min
 * Main course: 5 min
 * Drink: 1 min
 * 
 */

/**
 * 
 * In this part of the code, it will:
 * 
 * Search for the product with the highest preparation time and set it as the default time, since an order is only shipped when all products are ready. For example, a drink must wait for the main course to be ready so they can be delivered together.
 * 
 * Check for large orders.
 * 
 */

  let longestPreparationTime = 0

  let starterCount = 0
  let mainCourseCount = 0
  let drinkCourseCount = 0

  for(const item of cart) {
    const itemTime = Number(item.time)
    const qty = Number(item.quantity)

    if(itemTime > longestPreparationTime) {
      longestPreparationTime = itemTime
    }

    if(item.type.includes('starter')) {
      starterCount += qty
    } else if(item.type.includes('main course')) {
      mainCourseCount += qty
    } else if(item.type.includes('drink')) {
      drinkCourseCount += qty
    }

  }

  const extraStarterTime = starterCount > 4 ? (starterCount - 4) * 3 : 0
  const extraMainCourseTime = mainCourseCount > 4 ? (mainCourseCount - 4) * 5 : 0
  const extraDrinkTime = drinkCourseCount > 4 ? (drinkCourseCount - 4) * 1 : 0

  totalTimePreparation = Number(longestPreparationTime) + Number(extraStarterTime) + Number(extraMainCourseTime) + Number(extraDrinkTime)

  totalTime = Number(totalTimePreparation) + Number(deliveryTime)

  estimateDeliveryTime.innerText = 
  `Estimate: ${totalTime} min`

  return totalTime

}

function updateDeliveryTexts () {

  if(cart.length > 0) {
    if(deliveryTime === deliverys[0].time) {
  
      deliveryZoneComment.innerHTML = `Based on the type and quantity of items + delivery zone (${deliverys[0].type} zone).`
  
      deliveryFee.innerText = `${deliverys[0].price} €`
  
      calculateGlobalTime()
    } else if (deliveryTime === deliverys[1].time) {
  
  
      deliveryZoneComment.innerHTML = `Based on the type and quantity of items + delivery zone (${deliverys[1].type} zone).`
  
      deliveryFee.innerText = `${deliverys[1].price} €`
    
      calculateGlobalTime()
    } else if (deliveryTime === deliverys[2].time) {
  
  
      deliveryZoneComment.innerHTML = `Based on the type and quantity of items + delivery zone (${deliverys[2].type} zone).`
      
      deliveryFee.innerText = `${deliverys[2].price} €`
        
      calculateGlobalTime()
    }
  }


}

/* ============================================
EVENTS AND BINDINGS
============================================ */

document.querySelectorAll('.add-to-cart-button').forEach(btn => {
  btn.addEventListener('click', function (e) {

    const productId = this.dataset.id 

    addToCart(products[productId])

  })
})

document.addEventListener('click', function (e) {

  // Decrease Button

  if(e.target.classList.contains('btn-dec')) {

    const qtyInput = e.target.nextElementSibling

    let buttonId = qtyInput.dataset.id

    addToCart(products[buttonId], -1)

  }

  // Increase Button

  if(e.target.classList.contains('btn-inc')) {
    const qtyInput = e.target.previousElementSibling

    let buttonId = qtyInput.dataset.id
    
    addToCart(products[buttonId])

  }

  subtotal()

  total()

})

deliveryZones.addEventListener('click', () => {

  if(deliveryZones.value === 'Nearby') {

      deliveryTime = deliverys[0].time

      updateDeliveryTexts()
  
    } else if (deliveryZones.value === 'Medium') {

      deliveryTime = deliverys[1].time

      updateDeliveryTexts()
  
  
    } else if (deliveryZones.value === 'Far away') {

      deliveryTime = deliverys[2].time

      updateDeliveryTexts()
  
    }

})

/* ============================================
ORDER CREATION AND TRACKING
============================================ */

function newOrder () {

  let totalArticles = 0

  const prepTimeForThisOrder = totalTimePreparation
  const deliveryTimeForThisOrder = deliveryTime

  for(let i = 0; i < cart.length; i++) {
    totalArticles += Number(cart[i].quantity)
  }

  const delivery = deliverys.find(item => item.type === deliveryZones.value)

  order.push({
    orderNumber: `${randomInt(1, 10000000)}`,
    orderStatus: '',
    totalArticles,
    typeOfDelivery: delivery.type,
    totalTime,
    articles: []
  })

  const thisOrder = order[order.length - 1]

  const orderTrackingTitle = document.getElementById('order-tracking-title')

  orderTrackingTitle.innerHTML = 
  `
    <div>
      <h2>Order Tracking</h2>
      <span>Order nº ${order[order.length - 1].orderNumber} · ${order[order.length - 1].totalArticles} article(s) · ${order[order.length - 1].typeOfDelivery} Zone</span>
    </div>
    <button onclick="closeTrackingModal()">x</button>
  `

  for(let i = 0; i < cart.length; i++) {

    order[order.length - 1].articles.push(
      {
        name: cart[i].name,
        quantity: cart[i].quantity,
        time: cart[i].time,
      }
    )
  }

  const orderTimeHTML = document.getElementById('order-time-js')

  orderTimeHTML.innerHTML = `${order[order.length - 1].totalTime} min`

  const orderedItems = document.getElementById('order-items')

  orderedItems.innerHTML= ''

  for (let i = 0; i < order[order.length - 1].articles.length; i++) {

    let articleCotent = ''

    articleCotent = 
    `
    <p>${order[order.length - 1].articles[i].quantity}x ${order[order.length - 1].articles[i].name} <span>· ⏱ ~ ${order[order.length - 1].articles[i].time} min</span></p>
    ` 

    orderedItems.innerHTML = orderedItems.innerHTML + articleCotent

  }

  const trackingHTML = document.getElementById('tracking')

  trackingHTML.innerHTML = 
  `
  <div>
    <div class="tracking-dot tracking-dot-active" data-order-number='${order[order.length - 1].orderNumber}'></div>
    Order received
  </div>
  <div>
    <div class="tracking-dot" data-order-number='${order[order.length - 1].orderNumber}'></div>
    To be prepared
  </div>
  <div>
    <div class="tracking-dot" data-order-number='${order[order.length - 1].orderNumber}'></div>
    Ready
  </div>
  <div>
    <div class="tracking-dot" data-order-number='${order[order.length - 1].orderNumber}'></div>
    On the way
  </div>
  <div>
    <div class="tracking-dot" data-order-number='${order[order.length - 1].orderNumber}'></div>
    Delivered
  </div>
  `

  trackingDotsSelector(order[order.length - 1].orderNumber)

  const thisOrderNumber = order[order.length - 1].orderNumber
  const thisTrackingDots = trackingDots
  currentDisplayedOrderNumber = thisOrderNumber

  orderReceived(thisOrderNumber)
    .then(() => orderIsBeingPrepared(thisOrderNumber))
    .then(() => orderIsReadyForDelivery(thisOrderNumber, prepTimeForThisOrder))
    .then(() => orderIsOnTheWay(thisOrderNumber))
    .then(() => orderHasBeenDelivered(thisOrderNumber, deliveryTimeForThisOrder))
    .catch(() => console.log('Something went wrong with your order'));

  openTrackingModal(thisOrderNumber)

  cart = []

  renderCart()

  if(cart.length > 0) {
    updateDeliveryTexts ()
  } else {

    estimateDeliveryTime.innerText = 
    `Estimate: — min`

    deliveryFee.innerText = `—`

    deliveryZoneComment.innerHTML = `Add at least one item so we can calculate the preparation and delivery time.`
  }

}

function renderTrackingForOrder(orderNumber) {
  const thisOrder = order.find(o => o.orderNumber === String(orderNumber))
  if (!thisOrder) return

  // Title
  const orderTrackingTitle = document.getElementById('order-tracking-title')
  orderTrackingTitle.innerHTML = `
    <div>
      <h2>Order Tracking</h2>
      <span>
        Order nº ${thisOrder.orderNumber} · ${thisOrder.totalArticles} article(s) · ${thisOrder.typeOfDelivery} Zone
      </span>
    </div>
    <button data-close-tracking type="button">x</button>
  `

  const orderTimeHTML = document.getElementById('order-time-js')
  orderTimeHTML.innerHTML = `${thisOrder.totalTime} min`

  const orderedItems = document.getElementById('order-items')
  orderedItems.innerHTML = ''

  for (const art of thisOrder.articles) {
    orderedItems.innerHTML += `
      <p>
        ${art.quantity}x ${art.name}
        <span>· ⏱ ~ ${art.time} min</span>
      </p>
    `
  }

  const trackingHTML = document.getElementById('tracking')

  trackingHTML.innerHTML = `
    <div><div class="tracking-dot" data-order-number="${thisOrder.orderNumber}" data-step="0"></div>Order received</div>
    <div><div class="tracking-dot" data-order-number="${thisOrder.orderNumber}" data-step="1"></div>To be prepared</div>
    <div><div class="tracking-dot" data-order-number="${thisOrder.orderNumber}" data-step="2"></div>Ready</div>
    <div><div class="tracking-dot" data-order-number="${thisOrder.orderNumber}" data-step="3"></div>On the way</div>
    <div><div class="tracking-dot" data-order-number="${thisOrder.orderNumber}" data-step="4"></div>Delivered</div>
  `

  orderStatusValue.innerText = thisOrder.orderStatus || 'Order Received'

  const statusToIndex = {
    'Order Received': 0,
    'Being prepared': 1,
    'Ready': 2,
    'On the way': 3,
    'Delivered': 4,
  }
  const idx = statusToIndex[thisOrder.orderStatus] ?? 0

  const dots = document.querySelectorAll(`[data-order-number="${thisOrder.orderNumber}"]`)
  dots.forEach((d, i) => {
    d.classList.toggle('tracking-dot-active', i <= idx)
  })

  attachCloseTrackingListeners()
}

function isDisplayedOrder(orderNumber) {
  return orderNumber === currentDisplayedOrderNumber
}

function scheduleTrackingStep(orderNumber, delay, status) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const thisOrder = order.find(o => o.orderNumber === String(orderNumber))
      if (!thisOrder) return resolve()

      thisOrder.orderStatus = status

      if (isDisplayedOrder(String(orderNumber))) {
        renderTrackingForOrder(String(orderNumber));
      }

      resolve()
    }, delay)
  });
}

function trackingDotsSelector (orderID) {

  trackingDots = document.querySelectorAll(`[data-order-number='${orderID}']`)

}

const orderReceived = (orderNumber) =>
  scheduleTrackingStep(orderNumber, 0, 'Order Received')

const orderIsBeingPrepared = (orderNumber) =>
  scheduleTrackingStep(orderNumber, 2000, 'Being prepared')

const orderIsReadyForDelivery = (orderNumber, prepTime) =>
  scheduleTrackingStep(orderNumber, Number(prepTime) * 1000, 'Ready')

const orderIsOnTheWay = (orderNumber) =>
  scheduleTrackingStep(orderNumber, 2000, 'On the way')

const orderHasBeenDelivered = (orderNumber, deliveryDelay) =>
  scheduleTrackingStep(orderNumber, Number(deliveryDelay) * 1000, 'Delivered')

/* ============================================
ORDERS LISTINGS
============================================ */

function displayOpenOrders () {

  const ordersContainer = document.getElementById('orders-container')

  let activeOrders = order.filter((order) => {
    return order.orderStatus !== 'Delivered'
  })

  ordersContainer.innerHTML = ''

  let noActiveOrder = document.getElementById('no-orders-js')

  if(!noActiveOrder) {
    noActiveOrder = document.createElement('div')
    noActiveOrder.id = 'no-orders-js'
  }

  if(activeOrders.length === 0) {
    noActiveOrder.innerHTML = 'There are currently no active orders. Complete an order to view it here.'
    ordersContainer.appendChild(noActiveOrder)
    return
  }

  for(let i = 0; i < order.length; i++) {

    let productsContent = ''

    for (let v = 0; v < order[i].articles.length; v++) {

      let productsHTML = ''

      productsHTML = 
      `
      <p><strong>${order[i].articles[v].quantity}× ${order[i].articles[v].name}</strong> · ⏱ ~ ${order[i].articles[v].time} min</p>
      `
      
      productsContent = productsContent + productsHTML
    }

    if(order[i].orderStatus !== 'Delivered') {

      let orderContent = 
      `
      <div class="order-item">
          
        <div class="order-item-title">
          <div>
            <h4>Order ${order[i].orderNumber}</h4>
            <span>${order[i].totalArticles} item(s) · ${order[i].typeOfDelivery} zone</span>
          </div>
          <span>Status: <strong>${order[i].orderStatus}</strong></span>
        </div>

        <div class="order-item-content">
          ${productsContent}
          <p>Total estimate: ${order[i].totalTime} min</p>
        </div>

        <button onclick="openTrackingModal('${order[i].orderNumber}')">View tracking</button>

      </div>
      `

      ordersContainer.innerHTML = ordersContainer.innerHTML + orderContent

    }

  }

}

const openOrdersAutomaticRefresh = setInterval(() => {
  displayOpenOrders()
}, 500)


function displayHistoric () {
  const historyContainer = document.getElementById('historic-order-container')

  historyContainer.innerHTML = ''

  if (order.length === 0) {
    historyContainer.innerHTML = `
      <div id="no-historic-js">
        There is no historic yet. Complete an order to view it here.
      </div>
    `
    return
  }

  for (let i = order.length - 1; i > -1; i--) {
    let productsHistoricContent = ''

    for (let v = 0; v < order[i].articles.length; v++) {
      productsHistoricContent += `
        <p><strong>${order[i].articles[v].quantity}× ${order[i].articles[v].name}</strong>
        · ⏱ ~ ${order[i].articles[v].time} min</p>
      `
    }

    const orderHistoryContent = `
      <div class="order-item">
        <div class="order-item-title">
          <div>
            <h4>Order ${order[i].orderNumber}</h4>
            <span>${order[i].totalArticles} item(s) · ${order[i].typeOfDelivery} zone</span>
          </div>
          <span>Status: <strong>${order[i].orderStatus || 'Order Received'}</strong></span>
        </div>

        <div class="order-item-content">
          ${productsHistoricContent}
          <p>Total estimate: ${order[i].totalTime} min</p>
        </div>

        <!-- ✅ passa o orderNumber -->
        <button onclick="openTrackingModal('${order[i].orderNumber}')">View tracking</button>
      </div>
    `

    historyContainer.innerHTML += orderHistoryContent
  }
}

/* ============================================
UI HELPERS
============================================ */

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function openTrackingModal(orderNumber) {
  const orderTracking = document.getElementById('order-tracking')
  orderTracking.style.display = 'flex'

  closeHistoric()
  closeOpenOrders()

  currentDisplayedOrderNumber = String(orderNumber)

  renderTrackingForOrder(currentDisplayedOrderNumber)
}

function closeTrackingModal() {

  const orderTracking = document.getElementById('order-tracking')

  orderTracking.style.display = 'none'
}

function openOpenOrders () {

  const openOrders = document.getElementById('open-orders')

  openOrders.style.display = 'flex'

  displayOpenOrders()

}

function closeOpenOrders () {
  const openOrders = document.getElementById('open-orders')

  openOrders.style.display = 'none'
}

function attachCloseTrackingListeners() {
  document.querySelectorAll('[data-close-tracking]').forEach(btn => {
    btn.addEventListener('click', closeTrackingModal)
  })
}

if(document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', attachCloseTrackingListeners)
} else {
  attachCloseTrackingListeners()
}

function openHistoric () {
  
  const historic = document.getElementById('historic')

  historic.style.display = 'flex'

  displayHistoric()

}

function closeHistoric () {

  const historic = document.getElementById('historic')

  historic.style.display = 'none'

}


window.openTrackingModal = openTrackingModal
window.newOrder = newOrder
window.closeTrackingModal = closeTrackingModal
window.openOpenOrders = openOpenOrders
window.closeOpenOrders = closeOpenOrders
window.openHistoric = openHistoric
window.closeHistoric = closeHistoric