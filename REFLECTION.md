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
# Week 7 reflection

1. Copy one rule from your firestore.rules (the order or the menu rule) and explain it line by line: who is allowed, and which condition stops everyone else.

= My menu rule allows only the vendor who owns the shop to manage its menu items. The rule checks that the user is logged in using `request.auth != null`. It then checks whether the vendor's `ownerUid` matches the logged-in user's UID. This ensures that only the shop owner can add, update or delete menu items. Other users, including students and vendors who do not own the shop, are denied access. The ownership condition is what prevents unauthorised users from changing the menu.

2. For users, vendors, menu and orders: who can read and who can write each one, according to your rules?

= Users can read their own profiles, while only authorised users can create or update permitted profile information. Vendors can be read by users according to their approval status, while students can apply for a vendor account and admins can approve applications. Menu items can be read by users, but only the shop owner can add, update or delete them. Students can read and manage their own orders, while vendors can read orders belonging to their shop and update their status. These permissions are controlled by Firestore security rules.

3. Why is hiding the vendor buttons in React not enough to stop a student changing a menu price? What actually stops it?

= Hiding vendor buttons in React is not enough because students can still use browser developer tools or call Firestore functions directly. React only controls what users see on the website. Firestore Security Rules provide the actual protection by checking every database request. The rules verify the user's identity and role before allowing changes. Therefore, a student cannot change a menu price because they do not meet the vendor ownership conditions.

# Week 8 reflection

1. List your tests (at least 3). For each: what it checks, and what bug it would catch.

= I created several tests using Vitest to check whether my CampusEats features work correctly. The validation test checks whether the input values are valid and can catch errors such as empty or incorrect inputs. The MenuItemCard test checks whether menu item information is displayed correctly and whether the Add to Cart button works. The ProtectedRoute test checks whether users without the correct authentication or role are prevented from accessing restricted pages. I also created category filter tests to check whether selecting one category displays only matching items, selecting "All" displays every item, and selecting an unknown category returns an empty list. These tests help me identify problems early before deploying the application.

2. Your deployment: the steps you ran, your live URL, and one problem you hit (e.g. 404 on refresh) with its fix.

= I deployed my CampusEats application using Firebase Hosting. First, I built the React application using `npm run build`, which generated the production files inside the `dist` folder. Then, I configured Firebase Hosting to use `dist` as the public directory and enabled the single-page application rewrite. After that, I deployed the application using `firebase deploy`. One problem I encountered was related to Firebase configuration, where I had to make sure the correct `firebase.json` and `firestore.rules` files were in the project root. The SPA rewrite also helps prevent 404 errors when users refresh pages with different routes. My live URL is: **[https://campuseats-2414181.web.app]**.



3. One decision from Weeks 5–8 you would make differently now, and why.

= One decision I would make differently is organising and testing my code earlier instead of waiting until the later weeks. As I added more features, such as authentication, vendor roles, menu management and category filtering,