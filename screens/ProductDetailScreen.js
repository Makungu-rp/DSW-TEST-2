import React from 'react';
import { View, Text, Image, Button, StyleSheet, Alert } from 'react-native';
import { db, auth } from '../firebase/firebase';
import { ref, get, set } from 'firebase/database';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function ProductDetailScreen({ route }) {
  const product = route.params?.product;
  const userId = auth.currentUser?.uid;

  if (!product || !userId) return <View style={styles.container}><Text>Product not found!</Text></View>;

  const handleAddToCart = async () => {
    try {
      const cartRef = ref(db, `carts/${userId}/${product.id}`);
      const snapshot = await get(cartRef);
      const quantity = snapshot.exists() ? snapshot.val().quantity + 1 : 1;

      await set(cartRef, { title: product.title, price: product.price, image: product.image, quantity });
      await saveCartLocally(product.id, { title: product.title, price: product.price, image: product.image, quantity });
      Alert.alert('Success', 'Product added to cart!');
    } catch (error) {
      console.log(error);
      Alert.alert('Error', 'Could not add product to cart');
    }
  };

  const saveCartLocally = async (id, item) => {
    try {
      const storedCart = await AsyncStorage.getItem(`cart_${userId}`);
      const cart = storedCart ? JSON.parse(storedCart) : {};
      cart[id] = item;
      await AsyncStorage.setItem(`cart_${userId}`, JSON.stringify(cart));
    } catch (error) {
      console.log('AsyncStorage error:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Image source={{ uri: product.image }} style={styles.image} />
      <Text style={styles.title}>{product.title}</Text>
      <Text style={styles.price}>R {product.price}</Text>
      <Text style={styles.description}>{product.description}</Text>
      <Button title="Add to Cart" onPress={handleAddToCart} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  image: { width: '100%', height: 300, resizeMode: 'contain', marginBottom: 20 },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  price: { fontSize: 18, color: '#555', marginBottom: 10 },
  description: { fontSize: 16, marginBottom: 20 },
});
