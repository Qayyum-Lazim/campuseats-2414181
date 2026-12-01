import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
  arrayUnion,
} from 'firebase/firestore'
import { db } from '../firebase.js'

const list = (snapshot) =>
  snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))

// MODIFIED: Students only see approved shops.
export function subscribeToVendors(onData, onError) {
  const q = query(
    collection(db, 'vendors'),
    where('approved', '==', true),
  )

  return onSnapshot(q, (snapshot) => onData(list(snapshot)), onError)
}

export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, 'vendors', vendorId),
    (snapshot) => {
      onData(
        snapshot.exists()
          ? { id: snapshot.id, ...snapshot.data() }
          : null,
      )
    },
    onError,
  )
}

// Existing category filter is preserved.
// Supports both:
// subscribeToMenu(vendorId, category, onData, onError)
// useSubscription(subscribeToMenu, [vendorId], [])
export function subscribeToMenu(
  vendorId,
  categoryOrOnData,
  onDataOrOnError,
  maybeOnError,
) {
  const hasCategory = typeof categoryOrOnData !== 'function'
  const category = hasCategory ? categoryOrOnData : 'All'
  const onData = hasCategory ? onDataOrOnError : categoryOrOnData
  const onError = hasCategory ? maybeOnError : onDataOrOnError

  const menuRef = collection(db, 'vendors', vendorId, 'menu')

  const q = !category || category === 'All'
    ? query(menuRef)
    : query(menuRef, where('category', '==', category))

  return onSnapshot(
    q,
    (snapshot) =>
      onData(
        snapshot.docs.map((d) => ({
          id: d.id,
          vendorId,
          ...d.data(),
        })),
      ),
    onError,
  )
}

// ADDED: Get the shop owned by the logged-in user.
export function subscribeToMyVendor(uid, onData, onError) {
  const q = query(
    collection(db, 'vendors'),
    where('ownerUid', '==', uid),
  )

  return onSnapshot(
    q,
    (snapshot) => onData(list(snapshot)[0] ?? null),
    onError,
  )
}

// ADDED: Admin listens to applications that are not approved.
export function subscribeToPendingVendors(onData, onError) {
  const q = query(
    collection(db, 'vendors'),
    where('approved', '==', false),
  )

  return onSnapshot(
    q,
    (snapshot) => onData(list(snapshot)),
    onError,
  )
}

// ADDED: Student submits a vendor application.
export function applyAsVendor(user, { name, location, openHours }) {
  return addDoc(collection(db, 'vendors'), {
    name: name.trim(),
    location: location.trim(),
    openHours: openHours.trim(),
    isOpen: false,
    approved: false,
    ownerUid: user.uid,
    createdAt: serverTimestamp(),
  })
}

// ADDED: Approve the shop and change the applicant's role.
// Both updates happen together using a Firestore batch.
export async function approveVendor(vendor) {
  const batch = writeBatch(db)

  batch.update(
    doc(db, 'vendors', vendor.id),
    { approved: true },
  )

  batch.update(
    doc(db, 'users', vendor.ownerUid),
    { role: 'vendor' },
  )

  await batch.commit()
}

// B3: Vendor changes shop opening status.
export const setVendorOpen = (vendorId, isOpen) =>
  updateDoc(
    doc(db, 'vendors', vendorId),
    { isOpen },
  )

// B3/B6: Add a menu item with a category.
export async function addMenuItem(vendorId, item) {
  const ref = doc(
    collection(db, 'vendors', vendorId, 'menu'),
  )

  const category = item.category.trim()

  await setDoc(ref, {
    ...item,
    name: item.name.trim(),
    category,
    price: Number(item.price),
    photoUrl: item.photoUrl?.trim() || null,
    available: true,
  })

  // ADDED: Keep vendor's category list updated.
  await updateDoc(
    doc(db, 'vendors', vendorId),
    { categories: arrayUnion(category) },
  )
}

// B3: Vendor changes menu item availability.
export const setItemAvailable = (vendorId, itemId, available) =>
  updateDoc(
    doc(db, 'vendors', vendorId, 'menu', itemId),
    { available },
  )

// B6: Vendor edits an existing menu item.
export async function updateMenuItem(vendorId, itemId, changes) {
  await updateDoc(
    doc(db, 'vendors', vendorId, 'menu', itemId),
    changes,
  )

  if (changes.category?.trim()) {
    await updateDoc(
      doc(db, 'vendors', vendorId),
      {
        categories: arrayUnion(changes.category.trim()),
      },
    )
  }
}

// B3: Vendor deletes a menu item.
export const deleteMenuItem = (vendorId, itemId) =>
  deleteDoc(
    doc(db, 'vendors', vendorId, 'menu', itemId),
  )

// MODIFIED: Demo shops are approved public examples.
export async function seedDemoData(vendors) {
  const batch = writeBatch(db)

  vendors.forEach((vendor) => {
    const { id, menu = [], ...data } = vendor

    batch.set(
      doc(db, 'vendors', id),
      {
        ...data,
        approved: true,
        ownerUid: null,
      },
    )

    menu.forEach((item) => {
      const { id: itemId, ...itemData } = item

      const menuRef = itemId
        ? doc(db, 'vendors', id, 'menu', itemId)
        : doc(collection(db, 'vendors', id, 'menu'))

      batch.set(
        menuRef,
        {
          ...itemData,
          available: itemData.available ?? true,
        },
      )
    })
  })

  await batch.commit()
}