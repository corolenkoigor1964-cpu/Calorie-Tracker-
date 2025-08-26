import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Alert,
  ScrollView,
  Modal,
  Image,
} from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { Camera, Search, Plus, X } from 'lucide-react-native';
import { useFoodStore } from '@/stores/foodStore';

const FOOD_DATABASE = [
  { name: 'Банан', calories: 89, category: 'Фрукты', protein: 1.1, carbs: 23, fat: 0.3 },
  { name: 'Яблоко', calories: 52, category: 'Фрукты', protein: 0.3, carbs: 14, fat: 0.2 },
  { name: 'Хлеб белый', calories: 265, category: 'Выпечка', protein: 9, carbs: 49, fat: 3.2 },
  { name: 'Куриная грудка', calories: 165, category: 'Мясо', protein: 31, carbs: 0, fat: 3.6 },
  { name: 'Рис белый', calories: 130, category: 'Крупы', protein: 2.7, carbs: 28, fat: 0.3 },
  { name: 'Молоко 2.5%', calories: 52, category: 'Молочные', protein: 2.8, carbs: 4.7, fat: 2.5 },
  { name: 'Картофель', calories: 77, category: 'Овощи', protein: 2, carbs: 17, fat: 0.1 },
  { name: 'Макароны', calories: 131, category: 'Крупы', protein: 5, carbs: 25, fat: 1.1 },
];

export default function AddFoodTab() {
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [showCamera, setShowCamera] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFood, setSelectedFood] = useState<any>(null);
  const [quantity, setQuantity] = useState('100');
  const [unit, setUnit] = useState('г');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const cameraRef = useRef<CameraView>(null);
  const foodStore = useFoodStore();

  const filteredFoods = FOOD_DATABASE.filter(food =>
    food.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleTakePhoto = async () => {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert('Ошибка', 'Необходимо разрешение на использование камеры');
        return;
      }
    }

    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.8,
        });
        setCapturedImage(photo?.uri || null);
        setShowCamera(false);
        
        // Simulate food recognition
        setTimeout(() => {
          const randomFood = FOOD_DATABASE[Math.floor(Math.random() * FOOD_DATABASE.length)];
          setSelectedFood(randomFood);
          Alert.alert(
            'Продукт распознан!',
            `Найден продукт: ${randomFood.name}`,
            [{ text: 'OK' }]
          );
        }, 1000);
      } catch (error) {
        Alert.alert('Ошибка', 'Не удалось сделать фото');
      }
    }
  };

  const handleAddFood = async () => {
    if (!selectedFood) {
      Alert.alert('Ошибка', 'Выберите продукт');
      return;
    }

    const quantityNum = parseFloat(quantity);
    if (isNaN(quantityNum) || quantityNum <= 0) {
      Alert.alert('Ошибка', 'Введите корректное количество');
      return;
    }

    const calories = Math.round((selectedFood.calories * quantityNum) / 100);
    
    await foodStore.addFoodEntry({
      name: selectedFood.name,
      calories,
      quantity: quantityNum,
      unit,
      category: selectedFood.category,
      protein: selectedFood.protein ? (selectedFood.protein * quantityNum) / 100 : undefined,
      carbs: selectedFood.carbs ? (selectedFood.carbs * quantityNum) / 100 : undefined,
      fat: selectedFood.fat ? (selectedFood.fat * quantityNum) / 100 : undefined,
      imageUri: capturedImage || undefined,
    });

    Alert.alert('Успех', 'Продукт добавлен в дневник питания!');
    setSelectedFood(null);
    setQuantity('100');
    setCapturedImage(null);
    setSearchQuery('');
  };

  if (showCamera) {
    return (
      <View style={styles.cameraContainer}>
        <CameraView style={styles.camera} facing={facing} ref={cameraRef}>
          <View style={styles.cameraControls}>
            <TouchableOpacity
              style={styles.cameraButton}
              onPress={() => setShowCamera(false)}>
              <X size={24} color="white" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.captureButton}
              onPress={handleTakePhoto}>
              <View style={styles.captureInner} />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cameraButton}
              onPress={() => setFacing(current => (current === 'back' ? 'front' : 'back'))}>
              <Camera size={24} color="white" />
            </TouchableOpacity>
          </View>
        </CameraView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Добавить продукт</Text>
        <TouchableOpacity
          style={styles.cameraIcon}
          onPress={() => setShowCamera(true)}>
          <Camera size={24} color="#10B981" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.searchSection}>
          <View style={styles.searchContainer}>
            <Search size={20} color="#9CA3AF" />
            <TextInput
              style={styles.searchInput}
              placeholder="Поиск продуктов..."
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholderTextColor="#9CA3AF"
            />
          </View>

          {searchQuery.length > 0 && (
            <View style={styles.searchResults}>
              {filteredFoods.map((food, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.foodItem,
                    selectedFood?.name === food.name && styles.selectedFoodItem
                  ]}
                  onPress={() => setSelectedFood(food)}>
                  <View style={styles.foodInfo}>
                    <Text style={styles.foodName}>{food.name}</Text>
                    <Text style={styles.foodCategory}>{food.category}</Text>
                  </View>
                  <Text style={styles.foodCalories}>{food.calories} ккал/100г</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {capturedImage && (
          <View style={styles.capturedImageSection}>
            <Text style={styles.sectionTitle}>Сфотографированный продукт</Text>
            <Image source={{ uri: capturedImage }} style={styles.capturedImage} />
          </View>
        )}

        {selectedFood && (
          <View style={styles.selectedSection}>
            <Text style={styles.sectionTitle}>Выбранный продукт</Text>
            <View style={styles.selectedFood}>
              <View style={styles.selectedFoodHeader}>
                <Text style={styles.selectedFoodName}>{selectedFood.name}</Text>
                <Text style={styles.selectedFoodCalories}>
                  {selectedFood.calories} ккал/100г
                </Text>
              </View>
              
              <View style={styles.macronutrients}>
                <View style={styles.macro}>
                  <Text style={styles.macroValue}>{selectedFood.protein}г</Text>
                  <Text style={styles.macroLabel}>Белки</Text>
                </View>
                <View style={styles.macro}>
                  <Text style={styles.macroValue}>{selectedFood.carbs}г</Text>
                  <Text style={styles.macroLabel}>Углеводы</Text>
                </View>
                <View style={styles.macro}>
                  <Text style={styles.macroValue}>{selectedFood.fat}г</Text>
                  <Text style={styles.macroLabel}>Жиры</Text>
                </View>
              </View>

              <View style={styles.quantitySection}>
                <Text style={styles.quantityLabel}>Количество:</Text>
                <View style={styles.quantityInput}>
                  <TextInput
                    style={styles.quantityField}
                    value={quantity}
                    onChangeText={setQuantity}
                    keyboardType="numeric"
                    placeholder="100"
                  />
                  <Text style={styles.quantityUnit}>{unit}</Text>
                </View>
              </View>

              <View style={styles.calculatedCalories}>
                <Text style={styles.calculatedLabel}>Итого калорий:</Text>
                <Text style={styles.calculatedValue}>
                  {Math.round((selectedFood.calories * parseFloat(quantity || '0')) / 100)} ккал
                </Text>
              </View>

              <TouchableOpacity style={styles.addButton} onPress={handleAddFood}>
                <Plus size={20} color="white" />
                <Text style={styles.addButtonText}>Добавить в дневник</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    paddingTop: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
  },
  cameraIcon: {
    padding: 8,
  },
  cameraContainer: {
    flex: 1,
    backgroundColor: 'black',
  },
  camera: {
    flex: 1,
  },
  cameraControls: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingBottom: 60,
    paddingHorizontal: 40,
  },
  cameraButton: {
    width: 60,
    height: 60,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButton: {
    width: 80,
    height: 80,
    backgroundColor: 'white',
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureInner: {
    width: 60,
    height: 60,
    backgroundColor: '#10B981',
    borderRadius: 30,
  },
  searchSection: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    marginLeft: 12,
    color: '#1F2937',
  },
  searchResults: {
    marginTop: 12,
  },
  foodItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedFoodItem: {
    borderColor: '#10B981',
  },
  foodInfo: {
    flex: 1,
  },
  foodName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  foodCategory: {
    fontSize: 14,
    color: '#6B7280',
  },
  foodCalories: {
    fontSize: 14,
    fontWeight: '500',
    color: '#10B981',
  },
  capturedImageSection: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  capturedImage: {
    width: '100%',
    height: 200,
    borderRadius: 16,
  },
  selectedSection: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  selectedFood: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  selectedFoodHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  selectedFoodName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
    flex: 1,
  },
  selectedFoodCalories: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10B981',
  },
  macronutrients: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  macro: {
    alignItems: 'center',
  },
  macroValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  macroLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  quantitySection: {
    marginBottom: 16,
  },
  quantityLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  quantityInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 16,
  },
  quantityField: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
    color: '#1F2937',
  },
  quantityUnit: {
    fontSize: 16,
    color: '#6B7280',
  },
  calculatedCalories: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  calculatedLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  calculatedValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#10B981',
  },
  addButton: {
    backgroundColor: '#10B981',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 16,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});