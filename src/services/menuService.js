/**
 * Menu Service
 * CRUD operations for menu items and categories in Firestore.
 */
import {
    collection,
    doc,
    getDocs,
    getDoc,
    addDoc,
    updateDoc,
    deleteDoc,
    query,
    where,
    orderBy,
    serverTimestamp,
} from 'firebase/firestore';
import {
    ref,
    uploadBytes,
    getDownloadURL,
    deleteObject,
} from 'firebase/storage';
import { db, storage } from './firebase';

/* ── Categories ── */

export const getCategories = async () => {
    const q = query(collection(db, 'categories'), orderBy('order', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const addCategory = async (data) => {
    const docRef = await addDoc(collection(db, 'categories'), {
        ...data,
        isActive: true,
        createdAt: serverTimestamp(),
    });
    return docRef.id;
};

export const updateCategory = async (id, data) => {
    await updateDoc(doc(db, 'categories', id), data);
};

export const deleteCategory = async (id) => {
    await deleteDoc(doc(db, 'categories', id));
};

/* ── Menu Items ── */

export const getMenuItems = async (categoryId = null) => {
    let q;
    if (categoryId) {
        q = query(
            collection(db, 'menuItems'),
            where('categoryId', '==', categoryId),
            orderBy('createdAt', 'desc')
        );
    } else {
        q = query(collection(db, 'menuItems'), orderBy('createdAt', 'desc'));
    }
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const getFeaturedItems = async () => {
    const q = query(
        collection(db, 'menuItems'),
        where('isFeatured', '==', true),
        where('isAvailable', '==', true)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
};

export const getMenuItem = async (id) => {
    const docSnap = await getDoc(doc(db, 'menuItems', id));
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
};

/**
 * Upload food image to Firebase Storage.
 * Returns the download URL.
 */
export const uploadFoodImage = async (file) => {
    const fileName = `menu/${Date.now()}_${file.name}`;
    const storageRef = ref(storage, fileName);
    await uploadBytes(storageRef, file);
    return getDownloadURL(storageRef);
};

/**
 * Delete image from Firebase Storage by URL.
 */
export const deleteFoodImage = async (imageUrl) => {
    try {
        const storageRef = ref(storage, imageUrl);
        await deleteObject(storageRef);
    } catch (error) {
        console.warn('Image deletion failed (may not exist):', error);
    }
};

export const addMenuItem = async (data) => {
    const docRef = await addDoc(collection(db, 'menuItems'), {
        ...data,
        isAvailable: true,
        isFeatured: data.isFeatured || false,
        createdAt: serverTimestamp(),
    });
    return docRef.id;
};

export const updateMenuItem = async (id, data) => {
    await updateDoc(doc(db, 'menuItems', id), {
        ...data,
        updatedAt: serverTimestamp(),
    });
};

export const deleteMenuItem = async (id) => {
    await deleteDoc(doc(db, 'menuItems', id));
};
