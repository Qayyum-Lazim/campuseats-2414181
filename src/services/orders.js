import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  writeBatch,
  deleteDoc,
  updateDoc,
} from 'firebase/firestore'

import { db } from '../firebase.js'

// ADDED: Order status sequence.
export const STATUSES = [
  'Received',
  'Preparing',
  'Ready',
  'Collected',
]

// MODIFIED: Create one order per vendor in the cart.
export async function placeOrders(user, cart, details) {
  const byVendor = new Map()

  for (const line of cart) {
    const vendorId = line.item.vendorId
    const lines = byVendor.get(vendorId) ?? []

    byVendor.set(vendorId, [...lines, line])
  }

  const batch = writeBatch(db)

  for (const [vendorId, lines] of byVendor) {
    const ref = doc(collection(db, 'orders'))

    batch.set(ref, {
      studentUid: user.uid,
      studentName: details.name,
      mahallah: details.mahallah,
      pickupTime: details.pickupTime,

      vendorId,
      vendorName: lines[0].item.vendorName,

      // ADDED: Used to identify the vendor's orders.
      vendorOwnerUid:
        lines[0].item.vendorOwnerUid ?? null,

      items: lines.map(({ item, qty }) => ({
        itemId: item.id,
        name: item.name,
        price: Number(item.price),
        qty,
      })),

      total: lines.reduce(
        (sum, { item, qty }) =>
          sum + Number(item.price) * qty,
        0,
      ),

      status: 'Received',
      createdAt: serverTimestamp(),
    })
  }

  await batch.commit()
}

// Student listens to their own orders.
export function subscribeToMyOrders(uid, onData, onError) {
  const q = query(
    collection(db, 'orders'),
    where('studentUid', '==', uid),
  )

  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }))

      orders.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? 0) -
          (a.createdAt?.toMillis?.() ?? 0),
      )

      onData(orders)
    },
    onError,
  )
}

// ADDED: Vendor listens to their own orders.
export function subscribeToVendorOrders(
  ownerUid,
  onData,
  onError,
) {
  const q = query(
    collection(db, 'orders'),
    where('vendorOwnerUid', '==', ownerUid),
  )

  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }))

      orders.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? 0) -
          (a.createdAt?.toMillis?.() ?? 0),
      )

      onData(orders)
    },
    onError,
  )
}

// ADDED: Vendor updates an order's status.
export const updateOrderStatus = (orderId, status) =>
  updateDoc(
    doc(db, 'orders', orderId),
    { status },
  )

// Student changes pickup time.
export const changePickupTime = (orderId, pickupTime) =>
  updateDoc(
    doc(db, 'orders', orderId),
    { pickupTime },
  )

// Student cancels an order.
export const cancelOrder = (orderId) =>
  deleteDoc(doc(db, 'orders', orderId))