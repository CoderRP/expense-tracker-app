import { useState, useEffect } from 'react'
import { auth, googleProvider, db } from './firebase'
import { signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth'
import { collection, addDoc, query, where, onSnapshot, deleteDoc, doc, orderBy } from 'firebase/firestore'
import './App.css' // <--- Importing the CSS file we just made!

function App() {
  const [user, setUser] = useState(null)
  const [expenses, setExpenses] = useState([])
  
  // Form Inputs
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food') // New Feature!
  const [date, setDate] = useState('') // New Feature!

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
    })
    return () => unsubscribe()
  }, [])

  useEffect(() => {
    if (user) {
      // We added 'orderBy' so the newest items show first
      const q = query(collection(db, "expenses"), where("uid", "==", user.uid))
      const unsubscribe = onSnapshot(q, (snapshot) => {
        let tempExpenses = []
        snapshot.forEach((doc) => {
          tempExpenses.push({ ...doc.data(), id: doc.id })
        })
        // Sort by date (newest first)
        tempExpenses.sort((a, b) => new Date(b.date) - new Date(a.date))
        setExpenses(tempExpenses)
      })
      return () => unsubscribe()
    } else {
      setExpenses([])
    }
  }, [user])

  const total = expenses.reduce((sum, item) => sum + parseFloat(item.amount), 0)

  const handleGoogleLogin = async () => {
    try { await signInWithPopup(auth, googleProvider) } 
    catch (error) { console.error(error) }
  }

  const handleLogout = async () => { await signOut(auth) }

  const addExpense = async (e) => {
    e.preventDefault()
    if (name && amount && date) {
      await addDoc(collection(db, "expenses"), {
        name: name,
        amount: amount,
        category: category,
        date: date,
        uid: user.uid
      })
      setName('')
      setAmount('')
      // We don't reset Category or Date because users might add multiple items for today
    } else {
      alert("Please fill in all fields!")
    }
  }

  const deleteExpense = async (id) => {
    await deleteDoc(doc(db, "expenses", id))
  }

  // Helper to get an emoji based on category
  const getCategoryIcon = (cat) => {
    if (cat === 'Food') return '🍔'
    if (cat === 'Transport') return '🚗'
    if (cat === 'Entertainment') return '🎬'
    if (cat === 'Shopping') return '🛍️'
    if (cat === 'Bills') return '🧾'
    return '💰'
  }

  return (
    <div className="container">
      {!user ? (
        <div style={{textAlign: 'center'}}>
          <h1>💰 Expense Tracker</h1>
          <p>Track your spending easily.</p>
          <button className="login-btn" onClick={handleGoogleLogin}>Sign in with Google</button>
        </div>
      ) : (
        <div>
          <div className="profile-bar">
            <div className="profile-info">
              <img src={user.photoURL} alt="Profile" style={{borderRadius: '50%', width: '40px'}} />
              <span>Hi, <b>{user.displayName.split(' ')[0]}</b>!</span>
            </div>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>

          <form className="expense-form" onSubmit={addExpense}>
            <div className="input-group">
              <input 
                value={name} onChange={(e) => setName(e.target.value)} 
                type="text" placeholder="What did you buy?" style={{flex: 2}} 
              />
              <input 
                value={amount} onChange={(e) => setAmount(e.target.value)} 
                type="number" placeholder="$" style={{flex: 1}} 
              />
            </div>
            
            <div className="input-group">
              <select value={category} onChange={(e) => setCategory(e.target.value)} style={{flex: 1}}>
                <option value="Food">Food</option>
                <option value="Transport">Transport</option>
                <option value="Entertainment">Entertainment</option>
                <option value="Shopping">Shopping</option>
                <option value="Bills">Bills</option>
              </select>
              <input 
                value={date} onChange={(e) => setDate(e.target.value)} 
                type="date" style={{flex: 1}} 
              />
            </div>
            
            <button type="submit" className="add-btn">Add Expense</button>
          </form>

          <div className="total-box">
            Total Spent: <b style={{color: total > 100 ? '#ff4757' : '#2ed573'}}>${total.toFixed(2)}</b>
          </div>

          <ul className="expense-list">
            {expenses.map((item) => (
              <li key={item.id} className="expense-item">
                <div className="item-details">
                  <span className="item-cat">{getCategoryIcon(item.category)} {item.category} • {item.date}</span>
                  <span className="item-name">{item.name}</span>
                </div>
                <div className="item-right">
                  <span className="item-price">${item.amount}</span>
                  <button className="delete-btn" onClick={() => deleteExpense(item.id)}>×</button>
                </div>
              </li>
            ))}
          </ul>
          
          {expenses.length === 0 && <p style={{textAlign: 'center', color: '#aaa'}}>No expenses found. Start adding!</p>}
        </div>
      )}
    </div>
  )
}

export default App