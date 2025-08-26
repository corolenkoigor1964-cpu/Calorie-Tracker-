import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Trash2, Clock } from 'lucide-react-native';
import { FoodEntry } from '@/stores/foodStore';

interface FoodItemProps {
  entry: FoodEntry;
  onDelete?: () => void;
}

export function FoodItem({ entry, onDelete }: FoodItemProps) {
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {entry.imageUri && (
          <Image source={{ uri: entry.imageUri }} style={styles.image} />
        )}
        <View style={styles.info}>
          <Text style={styles.name}>{entry.name}</Text>
          <Text style={styles.details}>
            {entry.quantity} {entry.unit} • {entry.category}
          </Text>
          <View style={styles.timeRow}>
            <Clock size={14} color="#9CA3AF" />
            <Text style={styles.time}>
              {formatTime(new Date(entry.timestamp))}
            </Text>
          </View>
        </View>
        <View style={styles.calorieSection}>
          <Text style={styles.calories}>{entry.calories}</Text>
          <Text style={styles.calorieLabel}>ккал</Text>
        </View>
      </View>
      {onDelete && (
        <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
          <Trash2 size={20} color="#EF4444" />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  content: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: 12,
    marginRight: 16,
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  details: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 6,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  time: {
    fontSize: 12,
    color: '#9CA3AF',
    marginLeft: 4,
  },
  calorieSection: {
    alignItems: 'center',
  },
  calories: {
    fontSize: 20,
    fontWeight: '700',
    color: '#10B981',
  },
  calorieLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  deleteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    padding: 8,
  },
});