import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../firebase/firebase';

export default function ProductListScreen({ navigation }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');

  const fetchProducts = async (category = '') => {
    setLoading(true);
    const url = category ? `https://fakestoreapi.com/products/category/${category}` : 'https://fakestoreapi.com/products';
    const response = await fetch(url);
    const data = await response.json();
    setProducts(data);
    setLoading(false);
  };

  const fetchCategories = async () => {
    const response = await fetch('https://fakestoreapi.com/products/categories');
    const data = await response.json();
    setCategories(data);
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  return (
    <View style={styles.container}>
     
      <TouchableOpacity style={styles.button} onPress={() => signOut(auth)}>
        <Text style={styles.buttonText}>Logout</Text>
      </TouchableOpacity>

   
      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Cart')}>
        <Text style={styles.buttonText}>View Cart</Text>
      </TouchableOpacity>

      <Text style={styles.title}>ShopEZ Products</Text>

      <View style={styles.categoryContainer}>
        {categories.map(cat => (
          <TouchableOpacity key={cat} onPress={() => { setSelectedCategory(cat); fetchProducts(cat); }}>
            <Text style={[styles.category, selectedCategory === cat && styles.selectedCategory]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator size="large" />
      ) : (
        <FlatList
          data={products}
          keyExtractor={item => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity onPress={() => navigation.navigate('ProductDetail', { product: item })}>
              <View style={styles.item}>
                <Image source={{ uri: item.image }} style={styles.image} />
                <View>
                  <Text>{item.title}</Text>
                  <Text>R {item.price}</Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10 },
  title: { fontSize: 24, textAlign: 'center', marginVertical: 10 },
  categoryContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginVertical: 10 },
  category: { padding: 8, margin: 5, backgroundColor: '#eee', borderRadius: 5 },
  selectedCategory: { backgroundColor: '#ddd' },
  item: { flexDirection: 'row', padding: 10, borderBottomWidth: 1 },
  image: { width: 60, height: 60, marginRight: 10 },

 
  button: {
    backgroundColor: 'black',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    marginVertical: 2,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonContainer: {
  flexDirection: 'row',
  justifyContent: 'center', 
  gap: 10,                  
  marginVertical: 10,
},

smallButton: {
  backgroundColor: 'black',
  paddingVertical: 6,
  paddingHorizontal: 12,
  borderRadius: 5,
  alignItems: 'center', 
},
});
