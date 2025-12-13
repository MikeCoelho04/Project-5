export const products = [
  {
    id: 0,
    type: 'starter',
    name: 'Tomato Bruschetta',
    description: 'Rustic toasted bread with tomato, fresh basil, and extra virgin olive oil.',
    price: '4.50',
    time: '8',
  },
  {
    id: 1,
    type: 'main course',
    name: 'Tagliatelle',
    description: 'Fresh pasta with slow-cooked meat ragu, confit tomatoes, and basil.',
    price: '13.50',
    time: '18',
  },
  {
    id: 2,
    type: 'main course',
    name: 'Mushroom Risotto',
    description: 'Creamy Arborio cheese with sautéed mushrooms, Parmesan, and a touch of truffle.',
    price: '12.90',
    time: '22',
  }, 
  {
    id: 3,
    type: 'drink',
    name: 'Homemade Lemonade',
    description: 'Fresh lemonade with a touch of mint, without artificial colors or artificial colors.',
    price: '2.50',
    time: '2'
  },
  {
    id: 4,
    type: 'starter',
    name: 'Cheese Board',
    description: 'Selection of national and international cheeses, dried fruits and jams.',
    price: '6.40',
    time: '10',
  }
]

export function renderProducts() {

  const item = document.getElementById('menu-items')

  let content = ``
  let addContent = ``

  for(let i = 0; i < products.length; i++) {

    addContent =
     `
      <div class="item">  
        <div class="item-title">

          <div>
            <span>${products[i].type}</span>
            <h3>${products[i].name}</h3>
          </div>

          <span>~ ${products[i].time} min</span>

        </div>

        <p>${products[i].description}</p>

        <div>

          <span>

            <strong>${products[i].price} €</strong>
            / per dose

          </span>

          <button class="add-to-cart-button" data-id="${products[i].id}">Add</button>

        </div>
      </div>
    `

    content = content + addContent
  }

  item.innerHTML = content

}
