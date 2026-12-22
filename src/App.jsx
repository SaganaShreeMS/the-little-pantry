
import { useState } from 'react'
import './App.css'

const initialFoods = [
  { id: 1, name: 'Milk', emoji: '🥛', category: 'Dairy', quantity: 1, expiry: '2 days left', shelf: 'top' },
  { id: 2, name: 'Cheese', emoji: '🧀', category: 'Dairy', quantity: 2, expiry: '5 days left', shelf: 'top' },
  { id: 3, name: 'Strawberries', emoji: '🍓', category: 'Fruit', quantity: 1, expiry: '1 day left', shelf: 'middle' },
  { id: 4, name: 'Carrot', emoji: '🥕', category: 'Vegetable', quantity: 4, expiry: '6 days left', shelf: 'middle' },
  { id: 5, name: 'Eggs', emoji: '🥚', category: 'Dairy', quantity: 6, expiry: '8 days left', shelf: 'bottom' },
  { id: 6, name: 'Bread', emoji: '🍞', category: 'Bakery', quantity: 1, expiry: '3 days left', shelf: 'bottom' },
]

function App() {
  const [foods, setFoods] = useState(initialFoods)
  const [selectedFood, setSelectedFood] = useState(null)
  const [activePage, setActivePage] = useState('My Fridge')
  const [fridgeOpen, setFridgeOpen] = useState(false)
  const [graveyard, setGraveyard] = useState([])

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

  // Save the discarded food in the graveyard
  setGraveyard(currentGraveyard => [
    ...currentGraveyard,
    {
      ...selectedFood,
      discardedAt: new Date().toLocaleDateString()
    }
  ])

  // Remove it from the fridge
  setFoods(currentFoods =>
    currentFoods.filter(food => food.id !== selectedFood.id)
  )

  closeModal()
}

console.log('Food Graveyard:', graveyard)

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

            {/* FRIDGE BODY */}
            <div className="fridge-body">

              <div className="fridge-top">
                <span className="fridge-brand">LITTLE FRESH</span>
                <span className="fridge-light" />
              </div>

              {/* INTERIOR */}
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

          {/* OPEN / CLOSE CONTROL */}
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

      </section>
      )}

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
        {graveyard.map(food => (
          <div className="graveyard-card" key={food.id}>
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

              {/* QUANTITY CONTROLS */}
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

              {/* EXPIRY STATUS */}
              <div className="modal-stat">
                <span>EXPIRY STATUS</span>
                <strong>{selectedFood.expiry}</strong>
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
