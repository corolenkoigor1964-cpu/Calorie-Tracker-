import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Plus, Target, TrendingUp, Calendar } from 'lucide-react-native';
import { useFoodStore } from '@/stores/foodStore';
import { CircularProgress } from '@/components/CircularProgress';
import { FoodItem } from '@/components/FoodItem';

export default function HomeTab() {
  const { foodEntries, dailyGoal, getTodayEntries, getTotalCalories, isLoading } = useFoodStore();
  const [fadeAnim] = useState(new Animated.Value(0));
  
  const todayEntries = getTodayEntries();
  const totalCalories = getTotalCalories(todayEntries);
  const progress = Math.min((totalCalories / dailyGoal) * 100, 100);
  const remaining = Math.max(dailyGoal - totalCalories, 0);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  if (isLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <Text style={styles.loadingText}>Загрузка...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
          <Text style={styles.greeting}>Добро пожаловать!</Text>
          <Text style={styles.date}>
            {new Date().toLocaleDateString('ru-RU', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </Text>
        </Animated.View>

        <Animated.View style={[styles.progressCard, { opacity: fadeAnim }]}>
          <View style={styles.progressHeader}>
            <View style={styles.progressInfo}>
              <Text style={styles.caloriesConsumed}>{totalCalories}</Text>
              <Text style={styles.caloriesLabel}>калорий потреблено</Text>
            </View>
            <CircularProgress
              size={120}
              progress={progress}
              strokeWidth={8}
              color="#10B981"
              backgroundColor="#E5E7EB"
            />
          </View>
          
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Target size={20} color="#10B981" />
              <Text style={styles.statValue}>{dailyGoal}</Text>
              <Text style={styles.statLabel}>Цель</Text>
            </View>
            <View style={styles.statItem}>
              <TrendingUp size={20} color="#3B82F6" />
              <Text style={styles.statValue}>{remaining}</Text>
              <Text style={styles.statLabel}>Осталось</Text>
            </View>
            <View style={styles.statItem}>
              <Calendar size={20} color="#F97316" />
              <Text style={styles.statValue}>{todayEntries.length}</Text>
              <Text style={styles.statLabel}>Приёмов</Text>
            </View>
          </View>
        </Animated.View>

        <View style={styles.todaySection}>
          <Text style={styles.sectionTitle}>Сегодня съедено</Text>
          {todayEntries.length > 0 ? (
            todayEntries.map((entry, index) => (
              <FoodItem key={index} entry={entry} />
            ))
          ) : (
            <View style={styles.emptyState}>
              <Plus size={48} color="#D1D5DB" />
              <Text style={styles.emptyText}>Пока ничего не добавлено</Text>
              <Text style={styles.emptySubtext}>
                Нажмите на кнопку "Добавить", чтобы начать отслеживать калории
              </Text>
            </View>
          )}
        </View>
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
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  date: {
    fontSize: 16,
    color: '#6B7280',
    textTransform: 'capitalize',
  },
  progressCard: {
    marginHorizontal: 24,
    marginBottom: 32,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  progressInfo: {
    flex: 1,
  },
  caloriesConsumed: {
    fontSize: 36,
    fontWeight: '700',
    color: '#10B981',
    marginBottom: 4,
  },
  caloriesLabel: {
    fontSize: 16,
    color: '#6B7280',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  todaySection: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#9CA3AF',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    paddingHorizontal: 32,
    lineHeight: 20,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
});