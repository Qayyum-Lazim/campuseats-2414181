# Week 1 reflection
1. What is the difference between building a UI imperatively (plain DOM code) and
declaratively (React)?
=Imperative tells the browser how to build the UI, while declarative (React) describes what the UI should look like.
2. Why must a component name start with a capital letter?
=To differ between React components and HTML elements 
3. What does a fragment <>...</> do, and why not just use a <div>?
=A fragment allows multiple elements to be grouped without adding an extra element to the HTML/DOM. A <div> would create an unnecessary container.
4. Name one benefit of splitting the UI into small components.
=To easier access and maintain.
# Week 6 reflection
1. Explain, step by step, what happens from the moment you click
Place order until the new order appears on your Orders page.
Name the functions in your own code that run, and say why you
never call setOrders yourself.
=When I click the Place Order button, the CheckoutForm calls the handlePlaceOrder(details) function in CartPage.jsx. This function calls placeOrders(user, cart, details) from services/orders.js, which groups the cart items by vendor and creates new order documents in the Firestore orders collection. The batch.commit() function saves the orders to Firestore, and after it succeeds, clearCart() empties the cart and navigate('/orders') takes me to the Orders page. On the Orders page, the useMyOrders() hook calls subscribeToMyOrders() to listen for orders belonging to the logged-in student. Firestore's onSnapshot() retrieves the orders and updates them whenever there are changes. I do not manually create or update the orders state in CartPage because the onSnapshot() listener automatically provides the latest data, and the callback in useMyOrders() calls setOrders(data).
2. Why is orders a top-level collection, and why does each order
copy vendorName and each item’s name and price instead of
storing only IDs?
=The orders collection is top-level because orders belong to students, not individual vendors. Each order copies vendorName, item names and prices so the order keeps its original information even if the vendor or menu changes later. It also makes retrieving and displaying orders easier.
3. Your personal feature: which Firestore path and fields hold its
data, and which line of your code reads it? Paste that line.
=My personal feature is Filter by Category. Menu data is stored in vendors/{vendorId}/menu/{itemId}. The category field stores each item's category
code:
query(menuRef, where('category', '==', category))
When the user selects All, the query retrieves all menu items without filtering.
