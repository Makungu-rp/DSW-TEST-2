import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { db, auth } from '../firebase/firebase';
import { ref, onValue, set } from 'firebase/database';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function CartScreen() {
  const [cartItems, setCartItems] = useState([]);
  const [total, setTotal] = useState(0);
  const userId = auth.currentUser?.uid;

  useEffect(() => {
    if (!userId) return;
    const cartRef = ref(db, `carts/${userId}`);
    const unsubscribe = onValue(cartRef, snapshot => {
      const data = snapshot.val() || {};
      const items = Object.keys(data).map(key => ({ id: key, ...data[key] }));
      setCartItems(items);
      calculateTotal(items);
      saveCartToStorage(items);
    });
    loadCartFromStorage();
    return () => unsubscribe();
  }, []);

  const calculateTotal = items => setTotal(items.reduce((acc, item) => acc + item.price * item.quantity, 0));

  const saveCartToStorage = async items => {
    try { await AsyncStorage.setItem(`cart_${userId}`, JSON.stringify(items)); }
    catch (err) { console.log(err); }
  };

  const loadCartFromStorage = async () => {
    try {
      const storedCart = await AsyncStorage.getItem(`cart_${userId}`);
      if (storedCart) {
        const items = JSON.parse(storedCart);
        setCartItems(items);
        calculateTotal(items);
      }
    } catch (err) { console.log(err); }
  };

  const updateQuantity = (itemId, newQty) => {
    if (newQty < 1) return;
    const updatedItems = cartItems.map(item => item.id === itemId ? { ...item, quantity: newQty } : item);
    setCartItems(updatedItems);
    calculateTotal(updatedItems);
    set(ref(db, `carts/${userId}/${itemId}`), { ...cartItems.find(i => i.id === itemId), quantity: newQty });
    saveCartToStorage(updatedItems);
  };

  const removeItem = itemId => {
    Alert.alert('Remove Item', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => {
        const updatedItems = cartItems.filter(item => item.id !== itemId);
        setCartItems(updatedItems);
        calculateTotal(updatedItems);
        set(ref(db, `carts/${userId}/${itemId}`), null);
        saveCartToStorage(updatedItems);
      }},
    ]);
  };

  const renderItem = ({ item }) => (
    <View style={styles.itemContainer}>
      <Image source={{ uri: item.image }} style={styles.image} />
      <View style={styles.info}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.price}>R {item.price.toFixed(2)}</Text>
        <View style={styles.quantityContainer}>
          <TouchableOpacity onPress={() => updateQuantity(item.id, item.quantity - 1)} style={styles.qtyBtn}><Text>-</Text></TouchableOpacity>
          <Text style={styles.qtyText}>{item.quantity}</Text>
          <TouchableOpacity onPress={() => updateQuantity(item.id, item.quantity + 1)} style={styles.qtyBtn}><Text>+</Text></TouchableOpacity>
        </View>
        <TouchableOpacity onPress={() => removeItem(item.id)}><Text style={styles.remove}>Remove</Text></TouchableOpacity>
      </View>
      <Text style={styles.subtotal}>R {(item.price * item.quantity).toFixed(2)}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      {cartItems.length === 0 ? <Text style={styles.empty}>Your cart is empty</Text> :
      <>
        <FlatList data={cartItems} keyExtractor={item => item.id} renderItem={renderItem} />
        <View style={styles.totalContainer}><Text style={styles.totalText}>Total: R {total.toFixed(2)}</Text></View>
      </>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10, backgroundColor: '#fff' },
  itemContainer: { flexDirection: 'row', marginBottom: 15, alignItems: 'center' },
  image: { width: 80, height: 80, resizeMode: 'contain', marginRight: 10 },
  info: { flex: 1 },
  title: { fontSize: 16, fontWeight: 'bold' },
  price: { fontSize: 14, color: '#555' },
  quantityContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 5 },
  qtyBtn: { borderWidth: 1, borderColor: '#ccc', padding: 5, marginHorizontal: 5 },
  qtyText: { fontSize: 16 },
  remove: { color: 'red', marginTop: 5 },
  subtotal: { fontWeight: 'bold', fontSize: 16 },
  totalContainer: { paddingVertical: 10, borderTopWidth: 1, borderColor: '#ccc' },
  totalText: { fontSize: 18, fontWeight: 'bold', textAlign: 'right' },
  empty: { textAlign: 'center', marginTop: 50, fontSize: 16 }
});
