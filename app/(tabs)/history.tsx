import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Calendar, TrendingUp, ChartBar as BarChart3, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { useFoodStore } from '@/stores/foodStore';
import { FoodItem } from '@/components/FoodItem';
import { CircularProgress } from '@/components/CircularProgress';

export default function HistoryTab() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'day' | 'week' | 'month'>('day');
  const { getEntriesByDate, getTotalCalories, dailyGoal, removeFoodEntry, isLoading } = useFoodStore();

  const getEntriesForDate = (date: Date) => {
    return getEntriesByDate(date);
  };

  const getWeekData = () => {
    const weekDays = [];
    const startOfWeek = new Date(selectedDate);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay() + 1); // Monday

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      const entries = getEntriesForDate(day);
      const calories = getTotalCalories(entries);
      
      weekDays.push({
        date: day,
        calories,
        dayName: day.toLocaleDateString('ru-RU', { weekday: 'short' }),
      });
    }
    
    return weekDays;
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    
    if (viewMode === 'day') {
      newDate.setDate(selectedDate.getDate() + (direction === 'next' ? 1 : -1));
    } else if (viewMode === 'week') {
      newDate.setDate(selectedDate.getDate() + (direction === 'next' ? 7 : -7));
    } else if (viewMode === 'month') {
      newDate.setMonth(selectedDate.getMonth() + (direction === 'next' ? 1 : -1));
    }
    
    setSelectedDate(newDate);
  };

  const formatDateHeader = () => {
    if (viewMode === 'day') {
      return selectedDate.toLocaleDateString('ru-RU', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } else if (viewMode === 'week') {
      const weekStart = new Date(selectedDate);
      weekStart.setDate(selectedDate.getDate() - selectedDate.getDay() + 1);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      
      return `${weekStart.getDate()}-${weekEnd.getDate()} ${weekEnd.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}`;
    } else {
      return selectedDate.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' });
    }
  };

  const renderDayView = () => {
    const entries = getEntriesForDate(selectedDate);
    const totalCalories = getTotalCalories(entries);
    const progress = Math.min((totalCalories / dailyGoal) * 100, 100);

    return (
      <View style={styles.dayView}>
        <View style={styles.dayStatsCard}>
          <View style={styles.dayStatsHeader}>
            <View style={styles.dayStatsInfo}>
              <Text style={styles.dayCalories}>{totalCalories}</Text>
              <Text style={styles.dayCaloriesLabel}>калорий потреблено</Text>
              <Text style={styles.dayGoal}>из {dailyGoal} ккал</Text>
            </View>
            <CircularProgress
              size={100}
              progress={progress}
              strokeWidth={8}
              color="#10B981"
              backgroundColor="#E5E7EB"
            />
          </View>
        </View>

        <View style={styles.entriesSection}>
          <Text style={styles.entriesTitle}>
            Приёмы пищи ({entries.length})
          </Text>
          {entries.length > 0 ? (
            entries.map((entry, index) => (
              <FoodItem
                key={entry.id}
                entry={entry}
                onDelete={() => removeFoodEntry(entry.id)}
              />
            ))
          ) : (
            <View style={styles.emptyState}>
              <Calendar size={48} color="#D1D5DB" />
              <Text style={styles.emptyText}>Нет записей за этот день</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderWeekView = () => {
    const weekData = getWeekData();
    const maxCalories = Math.max(...weekData.map(d => d.calories), dailyGoal);

    return (
      <View style={styles.weekView}>
        <View style={styles.weekChart}>
          <Text style={styles.chartTitle}>Калории за неделю</Text>
          <View style={styles.chartContainer}>
            {weekData.map((day, index) => (
              <View key={index} style={styles.chartBar}>
                <View style={styles.barContainer}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: Math.max((day.calories / maxCalories) * 120, 4),
                        backgroundColor: day.calories > dailyGoal ? '#EF4444' : '#10B981',
                      }
                    ]}
                  />
                  <View style={[styles.goalLine, { bottom: (dailyGoal / maxCalories) * 120 }]} />
                </View>
                <Text style={styles.barLabel}>{day.dayName}</Text>
                <Text style={styles.barValue}>{day.calories}</Text>
              </View>
            ))}
          </View>
          <View style={styles.chartLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#10B981' }]} />
              <Text style={styles.legendText}>В пределах нормы</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendColor, { backgroundColor: '#EF4444' }]} />
              <Text style={styles.legendText}>Превышение</Text>
            </View>
          </View>
        </View>

        <View style={styles.weekStats}>
          <View style={styles.weekStatItem}>
            <Text style={styles.weekStatValue}>
              {Math.round(weekData.reduce((sum, day) => sum + day.calories, 0) / 7)}
            </Text>
            <Text style={styles.weekStatLabel}>Среднее в день</Text>
          </View>
          <View style={styles.weekStatItem}>
            <Text style={styles.weekStatValue}>
              {weekData.reduce((sum, day) => sum + day.calories, 0)}
            </Text>
            <Text style={styles.weekStatLabel}>Всего за неделю</Text>
          </View>
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <Text style={styles.loadingText}>Загрузка...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>История питания</Text>
      </View>

      <View style={styles.viewModeSelector}>
        {(['day', 'week'] as const).map((mode) => (
          <TouchableOpacity
            key={mode}
            style={[
              styles.viewModeButton,
              viewMode === mode && styles.viewModeButtonActive
            ]}
            onPress={() => setViewMode(mode)}>
            <Text style={[
              styles.viewModeText,
              viewMode === mode && styles.viewModeTextActive
            ]}>
              {mode === 'day' ? 'День' : 'Неделя'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.dateNavigation}>
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigateDate('prev')}>
          <ChevronLeft size={24} color="#6B7280" />
        </TouchableOpacity>
        
        <Text style={styles.dateHeader}>{formatDateHeader()}</Text>
        
        <TouchableOpacity
          style={styles.navButton}
          onPress={() => navigateDate('next')}>
          <ChevronRight size={24} color="#6B7280" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.content}>
        {viewMode === 'day' && renderDayView()}
        {viewMode === 'week' && renderWeekView()}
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
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1F2937',
  },
  viewModeSelector: {
    flexDirection: 'row',
    marginHorizontal: 24,
    marginBottom: 20,
    backgroundColor: '#E5E7EB',
    borderRadius: 12,
    padding: 4,
  },
  viewModeButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  viewModeButtonActive: {
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  viewModeText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  viewModeTextActive: {
    color: '#1F2937',
    fontWeight: '600',
  },
  dateNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  navButton: {
    padding: 8,
  },
  dateHeader: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    textAlign: 'center',
    flex: 1,
    textTransform: 'capitalize',
  },
  content: {
    flex: 1,
    paddingBottom: 100,
  },
  dayView: {
    paddingHorizontal: 24,
  },
  dayStatsCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  dayStatsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dayStatsInfo: {
    flex: 1,
  },
  dayCalories: {
    fontSize: 36,
    fontWeight: '700',
    color: '#10B981',
    marginBottom: 4,
  },
  dayCaloriesLabel: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 4,
  },
  dayGoal: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  entriesSection: {},
  entriesTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 16,
    color: '#9CA3AF',
    marginTop: 16,
  },
  weekView: {
    paddingHorizontal: 24,
  },
  weekChart: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 20,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 140,
    marginBottom: 20,
  },
  chartBar: {
    flex: 1,
    alignItems: 'center',
  },
  barContainer: {
    height: 120,
    width: 20,
    position: 'relative',
    justifyContent: 'flex-end',
  },
  bar: {
    width: 20,
    borderRadius: 10,
  },
  goalLine: {
    position: 'absolute',
    left: -5,
    right: -5,
    height: 1,
    backgroundColor: '#F97316',
  },
  barLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 8,
  },
  barValue: {
    fontSize: 10,
    color: '#9CA3AF',
    marginTop: 2,
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 2,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#6B7280',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
  },
  weekStats: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  weekStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  weekStatValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#10B981',
    marginBottom: 4,
  },
  weekStatLabel: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
});