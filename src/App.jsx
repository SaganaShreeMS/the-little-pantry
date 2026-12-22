
import { useState } from 'react'
import './App.css'

// GET TODAY'S DATE IN YYYY-MM-DD FORMAT
const getDateString = (offset = 0) => {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() + offset)

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// CALCULATE DAYS LEFT UNTIL EXPIRY
const getExpiryInfo = (expiryDate) => {
  if (!expiryDate) {
    return { daysLeft: null, label: 'No expiry date', status: 'unknown' }
  }

  const [year, month, day] = expiryDate.split('-').map(Number)
  const expiry = new Date(year, month - 1, day)
  const today = new Date()

  today.setHours(0, 0, 0, 0)

  const difference = Math.round(
    (expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  )

  if (difference < 0) {
    return {
      daysLeft: difference,
      label: `Expired ${Math.abs(difference)} days ago`,
      status: 'expired'
    }
  }

  if (difference === 0) {
    return {
      daysLeft: 0,
      label: 'Expires today',
      status: 'soon'
    }
  }

  if (difference <= 3) {
    return {
      daysLeft: difference,
      label: `${difference} ${difference === 1 ? 'day' : 'days'} left`,
      status: 'soon'
    }
  }

  return {
    daysLeft: difference,
    label: `${difference} days left`,
    status: 'fresh'
  }
}

// STARTING FOOD COLLECTION
const initialFoods = [
  {
    id: 1,
    name: 'Milk',
    emoji: '🥛',
    category: 'Dairy',
    quantity: 1,
    expiryDate: getDateString(2),
    shelf: 'top'
  },
  {
    id: 2,
    name: 'Cheese',
    emoji: '🧀',
    category: 'Dairy',
    quantity: 2,
    expiryDate: getDateString(5),
    shelf: 'top'
  },
  {
    id: 3,
    name: 'Strawberries',
    emoji: '🍓',
    category: 'Fruit',
    quantity: 1,
    expiryDate: getDateString(1),
    shelf: 'middle'
  },
  {
    id: 4,
    name: 'Carrot',
    emoji: '🥕',
    category: 'Vegetable',
    quantity: 4,
    expiryDate: getDateString(6),
    shelf: 'middle'
  },
  {
    id: 5,
    name: 'Eggs',
    emoji: '🥚',
    category: 'Dairy',
    quantity: 6,
    expiryDate: getDateString(8),
    shelf: 'bottom'
  },
  {
    id: 6,
    name: 'Bread',
    emoji: '🍞',
    category: 'Bakery',
    quantity: 1,
    expiryDate: getDateString(3),
    shelf: 'bottom'
  },
]

function App() {
  const [foods, setFoods] = useState(initialFoods)
  const [graveyard, setGraveyard] = useState([])
  const [selectedFood, setSelectedFood] = useState(null)
  const [activePage, setActivePage] = useState('My Fridge')
  const [fridgeOpen, setFridgeOpen] = useState(false)
  const [showAddFood, setShowAddFood] = useState(false)

  const navigation = [
    'My Fridge',
    'Expiry Radar',
    'Achievements',
    'Food Graveyard',
  ]

  const closeModal = () => setSelectedFood(null)

  // UPDATE FOOD QUANTITY
  const updateQuantity = (change) => {
    if (!selectedFood) return

    const updatedQuantity = selectedFood.quantity + change

    if (updatedQuantity < 1) return

    setFoods(currentFoods =>
      currentFoods.map(food =>
        food.id === selectedFood.id
          ? { ...food, quantity: updatedQuantity }
          : food
      )
    )

    setSelectedFood(currentFood => ({
      ...currentFood,
      quantity: updatedQuantity
    }))
  }

  // CONSUME FOOD
  const consumeFood = () => {
    if (!selectedFood) return

    setFoods(currentFoods =>
      currentFoods
        .map(food =>
          food.id === selectedFood.id
            ? { ...food, quantity: food.quantity - 1 }
            : food
        )
        .filter(food => food.quantity > 0)
    )

    closeModal()
  }

  // DISCARD FOOD
  const discardFood = () => {
    if (!selectedFood) return

    setGraveyard(currentGraveyard => [
      ...currentGraveyard,
      {
        ...selectedFood,
        discardedAt: new Date().toLocaleDateString()
      }
    ])

    setFoods(currentFoods =>
      currentFoods.filter(food => food.id !== selectedFood.id)
    )

    closeModal()
  }

  // ADD NEW FOOD
  const addFood = (event) => {
    event.preventDefault()

    const formData = new FormData(event.target)

    const name = formData.get('name').trim()
    const category = formData.get('category')
    const quantity = Number(formData.get('quantity'))
    const purchaseDate = formData.get('purchaseDate')
    const expiryDate = formData.get('expiryDate')
    const shelf = formData.get('shelf')

    if (!name || quantity < 1 || !purchaseDate || !expiryDate) return

    const foodEmojis = {
      milk: '🥛',
      cheese: '🧀',
      yogurt: '🥣',
      curd: '🥣',
      butter: '🧈',
      banana: '🍌',
      bananas: '🍌',
      apple: '🍎',
      apples: '🍎',
      strawberry: '🍓',
      strawberries: '🍓',
      orange: '🍊',
      oranges: '🍊',
      grapes: '🍇',
      mango: '🥭',
      mangoes: '🥭',
      carrot: '🥕',
      carrots: '🥕',
      tomato: '🍅',
      tomatoes: '🍅',
      potato: '🥔',
      potatoes: '🥔',
      broccoli: '🥦',
      bread: '🍞',
      egg: '🥚',
      eggs: '🥚',
      chicken: '🍗',
      fish: '🐟'
    }

    const categoryEmojis = {
      Dairy: '🥛',
      Fruit: '🍓',
      Vegetable: '🥕',
      Bakery: '🍞',
      Meat: '🥩',
      Other: '🍱'
    }

    const newItem = {
      id: Date.now(),
      name,
      emoji:
        foodEmojis[name.toLowerCase()] ||
        categoryEmojis[category] ||
        '🍱',
      category,
      quantity,
      purchaseDate,
      expiryDate,
      shelf
    }

    setFoods(currentFoods => [...currentFoods, newItem])
    setShowAddFood(false)
  }

  // EXPIRY RADAR GROUPS
  const expiredFoods = foods.filter(
    food => getExpiryInfo(food.expiryDate).status === 'expired'
  )

  const soonFoods = foods.filter(
    food => getExpiryInfo(food.expiryDate).status === 'soon'
  )

  const freshFoods = foods.filter(
    food => getExpiryInfo(food.expiryDate).status === 'fresh'
  )

  // REUSABLE EXPIRY FOOD CARD
  const renderExpiryCard = (food) => {
    const expiryInfo = getExpiryInfo(food.expiryDate)

    return (
      <button
        className="expiry-food-card"
        key={food.id}
        onClick={() => setSelectedFood(food)}
      >
        <span className="expiry-food-emoji">{food.emoji}</span>

        <span className="expiry-food-info">
          <strong>{food.name}</strong>
          <small>{food.category} · Quantity: {food.quantity}</small>
        </span>

        <span className="expiry-food-date">
          {expiryInfo.label}
        </span>
      </button>
    )
  }

  return (
    <main className="game-shell">

      {/* HEADER */}
      <header className="game-header">
        <div className="brand">
          <span className="brand-icon">🏠</span>
          <div>
            <h1>THE LITTLE PANTRY</h1>
            <p>A little home for everything delicious.</p>
          </div>
        </div>

        <div className="player-stats">
          <div className="stat-box xp-box">
            <span>⭐ XP</span>
            <strong>240</strong>
          </div>

          <div className="stat-box level-box">
            <span>LEVEL</span>
            <strong>03</strong>
          </div>
        </div>
      </header>

      {/* NAVIGATION */}
      <nav className="game-nav" aria-label="Main navigation">
        {navigation.map(item => (
          <button
            key={item}
            className={`nav-button ${activePage === item ? 'active' : ''}`}
            onClick={() => {
              setActivePage(item)
              setSelectedFood(null)
              setShowAddFood(false)
            }}
          >
            {item}
          </button>
        ))}
      </nav>

      {/* WELCOME */}
      <section className="welcome-section">
        <div>
          <p className="eyebrow">PLAYER 01 • HOME BASE</p>
          <h2>
            {activePage === 'My Fridge'
              ? 'Welcome back home!'
              : activePage}
          </h2>
          <p className="welcome-copy">
            A happy little home starts with a happy little fridge.
          </p>
        </div>

        <div className="fridge-health">
          <span>💜 FRIDGE HEALTH</span>
          <strong>85%</strong>
          <div className="health-track">
            <div className="health-fill" />
          </div>
        </div>
      </section>

      {/* FRIDGE AREA */}
      {activePage === 'My Fridge' && (
        <section className="fridge-section">

          <div className="section-heading">
            <div>
              <span className="eyebrow">YOUR FOOD COLLECTION</span>
              <h2>THE FRIDGE</h2>
            </div>

            <span className="food-count">
              🥑 {foods.length} ITEMS
            </span>
          </div>

          <div className="fridge-stage">

            <div className={`fridge ${fridgeOpen ? 'is-open' : ''}`}>

              <div className="fridge-body">

                <div className="fridge-top">
                  <span className="fridge-brand">LITTLE FRESH</span>
                  <span className="fridge-light" />
                </div>

                <div className="fridge-interior">

                  {['top', 'middle', 'bottom'].map(shelf => (
                    <div className="fridge-shelf" key={shelf}>
                      <div className="food-row">

                        {foods
                          .filter(food => food.shelf === shelf)
                          .map(food => (
                            <button
                              key={food.id}
                              className="food-sprite"
                              onClick={() => setSelectedFood(food)}
                              aria-label={`View ${food.name}`}
                            >
                              <span className="food-emoji">
                                {food.emoji}
                              </span>
                              <span className="food-name">
                                {food.name}
                              </span>
                            </button>
                          ))}

                      </div>
                    </div>
                  ))}

                  <div className="fridge-drawer">
                    <span>🥬 FRESH DRAWER</span>
                  </div>

                </div>

                {/* LEFT DOOR */}
                <div className="fridge-door left-door">
                  <div className="door-handle" />

                  <div className="door-note shopping-note">
                    <span>🛒 SHOPPING LIST</span>
                    <p>□ Fresh milk</p>
                    <p>□ Strawberries</p>
                    <p>□ Bread</p>
                  </div>

                  <div className="door-note reminder-note">
                    <span>📌 REMINDER</span>
                    <p>Use the strawberries soon!</p>
                  </div>

                  <span className="door-magnet">⭐</span>
                </div>

                {/* RIGHT DOOR */}
                <div className="fridge-door right-door">
                  <div className="door-handle" />

                  <div className="door-note message-note">
                    <span>💌 LITTLE NOTE</span>
                    <p>Good food, good mood!</p>
                  </div>

                  <div className="door-photo">
                    <span>🏡</span>
                    <small>HOME SWEET HOME</small>
                  </div>

                  <span className="door-magnet">🌷</span>
                </div>

              </div>
            </div>

            <button
              className="fridge-toggle"
              onClick={() => setFridgeOpen(!fridgeOpen)}
            >
              {fridgeOpen ? '🚪 CLOSE FRIDGE' : '🚪 OPEN FRIDGE'}
            </button>

          </div>

          <p className="fridge-instruction">
            {fridgeOpen
              ? 'Your food collection is waiting! Click an item to inspect it.'
              : 'Open your fridge to see what is inside!'}
          </p>

          <button
            className="add-food-button"
            onClick={() => setShowAddFood(true)}
          >
            ➕ ADD FOOD
          </button>

        </section>
      )}

      {/* EXPIRY RADAR */}
      {activePage === 'Expiry Radar' && (
        <section className="expiry-section">

          <div className="section-heading">
            <div>
              <span className="eyebrow">KEEP AN EYE ON YOUR FOOD</span>
              <h2>EXPIRY RADAR 📡</h2>
            </div>

            <span className="food-count">
              🥑 {foods.length} ITEMS TRACKED
            </span>
          </div>

          <p className="expiry-intro">
            A little reminder to enjoy your food before it goes bad!
          </p>

          {/* EXPIRY SUMMARY */}
          <div className="expiry-summary">

            <div className="expiry-summary-card expired-summary">
              <span>⚠️</span>
              <strong>{expiredFoods.length}</strong>
              <small>EXPIRED</small>
            </div>

            <div className="expiry-summary-card soon-summary">
              <span>⏳</span>
              <strong>{soonFoods.length}</strong>
              <small>EXPIRING SOON</small>
            </div>

            <div className="expiry-summary-card fresh-summary">
              <span>🌱</span>
              <strong>{freshFoods.length}</strong>
              <small>FRESH</small>
            </div>

          </div>

          {/* EXPIRED FOODS */}
          <div className="expiry-group expired-group">
            <div className="expiry-group-heading">
              <h3>⚠️ Already expired</h3>
              <span>{expiredFoods.length} ITEMS</span>
            </div>

            {expiredFoods.length === 0 ? (
              <p className="expiry-empty">
                Nothing expired. That's lovely! 🌷
              </p>
            ) : (
              <div className="expiry-food-list">
                {expiredFoods.map(renderExpiryCard)}
              </div>
            )}
          </div>

          {/* EXPIRING SOON */}
          <div className="expiry-group soon-group">
            <div className="expiry-group-heading">
              <h3>⏳ Expiring soon</h3>
              <span>{soonFoods.length} ITEMS</span>
            </div>

            {soonFoods.length === 0 ? (
              <p className="expiry-empty">
                Nothing needs urgent attention right now!
              </p>
            ) : (
              <div className="expiry-food-list">
                {soonFoods.map(renderExpiryCard)}
              </div>
            )}
          </div>

          {/* FRESH FOODS */}
          <div className="expiry-group fresh-group">
            <div className="expiry-group-heading">
              <h3>🌱 Still fresh</h3>
              <span>{freshFoods.length} ITEMS</span>
            </div>

            {freshFoods.length === 0 ? (
              <p className="expiry-empty">
                No fresh items at the moment.
              </p>
            ) : (
              <div className="expiry-food-list">
                {freshFoods.map(renderExpiryCard)}
              </div>
            )}
          </div>

        </section>
      )}

      {/* FOOD GRAVEYARD */}
      {activePage === 'Food Graveyard' && (
        <section className="graveyard-section">

          <div className="section-heading">
            <div>
              <span className="eyebrow">A LITTLE PLACE TO REMEMBER</span>
              <h2>FOOD GRAVEYARD ⚰️</h2>
            </div>

            <span className="food-count">
              🪦 {graveyard.length} ITEMS
            </span>
          </div>

          <div className="graveyard-stats">
            <div className="graveyard-stat">
              <span>FOOD ITEMS WASTED</span>
              <strong>{graveyard.length}</strong>
            </div>

            <div className="graveyard-stat">
              <span>TOTAL QUANTITY WASTED</span>
              <strong>
                {graveyard.reduce(
                  (total, food) => total + food.quantity,
                  0
                )}
              </strong>
            </div>
          </div>

          {graveyard.length === 0 ? (
            <div className="graveyard-empty">
              <span>🌱</span>
              <h3>It's peaceful here!</h3>
              <p>No food has been discarded yet.</p>
              <p>Let's keep your little pantry waste-free!</p>
            </div>
          ) : (
            <div className="graveyard-list">
              {graveyard.map((food, index) => (
                <div
                  className="graveyard-card"
                  key={`${food.id}-${index}`}
                >
                  <span className="graveyard-emoji">
                    {food.emoji}
                  </span>

                  <div className="graveyard-info">
                    <h3>{food.name}</h3>
                    <p>{food.category}</p>
                    <small>
                      Discarded on: {food.discardedAt}
                    </small>
                  </div>

                  <div className="graveyard-quantity">
                    <span>WASTED</span>
                    <strong>×{food.quantity}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}

        </section>
      )}

      {/* ADD FOOD MODAL */}
      {showAddFood && (
        <div
          className="modal-overlay"
          onClick={() => setShowAddFood(false)}
        >
          <form
            className="food-modal add-food-modal"
            onSubmit={addFood}
            onClick={event => event.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close"
              onClick={() => setShowAddFood(false)}
              aria-label="Close add food form"
            >
              ×
            </button>

            <div className="modal-header">
              <span className="eyebrow">NEW FOOD ENTRY</span>
              <span className="detail-emoji">🍱</span>
              <h2>Add to Fridge</h2>
              <span className="food-category">
                Give your food a little home!
              </span>
            </div>

            <div className="add-food-fields">

              <label>
                FOOD NAME
                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Apples"
                  required
                />
              </label>

              <label>
                CATEGORY
                <select name="category" defaultValue="Other">
                  <option value="Dairy">Dairy</option>
                  <option value="Fruit">Fruit</option>
                  <option value="Vegetable">Vegetable</option>
                  <option value="Bakery">Bakery</option>
                  <option value="Meat">Meat</option>
                  <option value="Other">Other</option>
                </select>
              </label>

              <label>
                QUANTITY
                <input
                  type="number"
                  name="quantity"
                  min="1"
                  defaultValue="1"
                  required
                />
              </label>

              <label>
                PURCHASE DATE
                <input
                  type="date"
                  name="purchaseDate"
                  defaultValue={getDateString()}
                  max={getDateString()}
                  required
                />
              </label>

              <label>
                EXPIRY DATE
                <input
                  type="date"
                  name="expiryDate"
                  min={getDateString()}
                  required
                />
              </label>

              <label>
                FRIDGE SHELF
                <select name="shelf" defaultValue="middle">
                  <option value="top">Top Shelf</option>
                  <option value="middle">Middle Shelf</option>
                  <option value="bottom">Bottom Shelf</option>
                </select>
              </label>

            </div>

            <div className="modal-actions">
              <button type="submit" className="consume-button">
                ➕ SAVE FOOD
              </button>

              <button
                type="button"
                className="discard-button"
                onClick={() => setShowAddFood(false)}
              >
                CANCEL
              </button>
            </div>

            <p className="modal-note">
              EVERY LITTLE ITEM MATTERS!
            </p>

          </form>
        </div>
      )}

      {/* FOOD DETAILS MODAL */}
      {selectedFood && (
        <div className="modal-overlay" onClick={closeModal}>
          <div
            className="food-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="food-modal-title"
            onClick={event => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={closeModal}
              aria-label="Close food details"
            >
              ×
            </button>

            <div className="modal-header">
              <span className="eyebrow">
                FOOD FILE #{selectedFood.id}
              </span>

              <span className="detail-emoji">
                {selectedFood.emoji}
              </span>

              <h2 id="food-modal-title">
                {selectedFood.name}
              </h2>

              <span className="food-category">
                {selectedFood.category}
              </span>
            </div>

            <div className="modal-body">

              <div className="modal-stat">
                <span>QUANTITY</span>

                <div className="quantity-controls">
                  <button
                    type="button"
                    onClick={() => updateQuantity(-1)}
                  >
                    −
                  </button>

                  <strong>{selectedFood.quantity}</strong>

                  <button
                    type="button"
                    onClick={() => updateQuantity(1)}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="modal-stat">
                <span>EXPIRY STATUS</span>
                <strong>
                  {getExpiryInfo(selectedFood.expiryDate).label}
                </strong>
              </div>

            </div>

            <div className="modal-actions">
              <button
                className="consume-button"
                onClick={consumeFood}
              >
                🍽️ Consume
              </button>

              <button
                className="discard-button"
                onClick={discardFood}
              >
                🗑️ Discard
              </button>
            </div>

            <p className="modal-note">
              YOUR FOOD, YOUR LITTLE HOME!
            </p>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="game-footer">
        <span>🏠 THE LITTLE PANTRY</span>
        <span>MADE WITH ♡ AND A LITTLE PIXEL MAGIC</span>
      </footer>

    </main>
  )
}

export default App
