import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { User, CreditCard as Edit, Target, Settings, Bell, CircleHelp as HelpCircle } from 'lucide-react-native';
import { useFoodStore } from '@/stores/foodStore';

export default function ProfileTab() {
  const [isEditing, setIsEditing] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [tempProfile, setTempProfile] = useState({
    name: '',
    age: 25,
    weight: 70,
    height: 170,
    activityLevel: 'moderate' as const,
    goal: 'maintain' as const,
  });
  
  const { userProfile, dailyGoal, updateUserProfile, isLoading } = useFoodStore();

  useEffect(() => {
    if (!isLoading) {
      setTempProfile({
        name: userProfile.name,
        age: userProfile.age,
        weight: userProfile.weight,
        height: userProfile.height,
        activityLevel: userProfile.activityLevel,
        goal: userProfile.goal,
      });
    }
  }, [isLoading, userProfile]);

  const handleSaveProfile = async () => {
    if (!tempProfile.name.trim()) {
      Alert.alert('Ошибка', 'Введите имя');
      return;
    }

    if (tempProfile.age < 15 || tempProfile.age > 100) {
      Alert.alert('Ошибка', 'Возраст должен быть от 15 до 100 лет');
      return;
    }

    if (tempProfile.weight < 30 || tempProfile.weight > 300) {
      Alert.alert('Ошибка', 'Вес должен быть от 30 до 300 кг');
      return;
    }

    if (tempProfile.height < 100 || tempProfile.height > 250) {
      Alert.alert('Ошибка', 'Рост должен быть от 100 до 250 см');
      return;
    }

    await updateUserProfile(tempProfile);
    setIsEditing(false);
    Alert.alert('Успех', 'Профиль обновлён!');
  };

  const calculateBMI = () => {
    const heightInMeters = tempProfile.height / 100;
    return (tempProfile.weight / (heightInMeters * heightInMeters)).toFixed(1);
  };

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { text: 'Недостаток веса', color: '#3B82F6' };
    if (bmi < 25) return { text: 'Норма', color: '#10B981' };
    if (bmi < 30) return { text: 'Избыточный вес', color: '#F97316' };
    return { text: 'Ожирение', color: '#EF4444' };
  };

  const activityLabels = {
    sedentary: 'Сидячий образ жизни',
    light: 'Лёгкая активность',
    moderate: 'Умеренная активность',
    active: 'Высокая активность',
    very_active: 'Очень высокая активность',
  };

  const goalLabels = {
    lose: 'Похудение',
    maintain: 'Поддержание веса',
    gain: 'Набор веса',
  };

  const renderEditForm = () => (
    <ScrollView style={styles.editForm}>
      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Имя</Text>
        <TextInput
          style={styles.textInput}
          value={tempProfile.name}
          onChangeText={(text) => setTempProfile(prev => ({ ...prev, name: text }))}
          placeholder="Введите ваше имя"
        />
      </View>

      <View style={styles.inputRow}>
        <View style={[styles.inputGroup, { flex: 1, marginRight: 12 }]}>
          <Text style={styles.inputLabel}>Возраст</Text>
          <TextInput
            style={styles.textInput}
            value={tempProfile.age.toString()}
            onChangeText={(text) => setTempProfile(prev => ({ ...prev, age: parseInt(text) || 0 }))}
            keyboardType="numeric"
            placeholder="лет"
          />
        </View>

        <View style={[styles.inputGroup, { flex: 1, marginLeft: 12 }]}>
          <Text style={styles.inputLabel}>Вес</Text>
          <TextInput
            style={styles.textInput}
            value={tempProfile.weight.toString()}
            onChangeText={(text) => setTempProfile(prev => ({ ...prev, weight: parseFloat(text) || 0 }))}
            keyboardType="numeric"
            placeholder="кг"
          />
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Рост</Text>
        <TextInput
          style={styles.textInput}
          value={tempProfile.height.toString()}
          onChangeText={(text) => setTempProfile(prev => ({ ...prev, height: parseInt(text) || 0 }))}
          keyboardType="numeric"
          placeholder="см"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Уровень активности</Text>
        <View style={styles.optionsContainer}>
          {Object.entries(activityLabels).map(([key, label]) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.optionButton,
                tempProfile.activityLevel === key && styles.optionButtonActive
              ]}
              onPress={() => setTempProfile(prev => ({ ...prev, activityLevel: key as any }))}>
              <Text style={[
                styles.optionText,
                tempProfile.activityLevel === key && styles.optionTextActive
              ]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.inputLabel}>Цель</Text>
        <View style={styles.optionsContainer}>
          {Object.entries(goalLabels).map(([key, label]) => (
            <TouchableOpacity
              key={key}
              style={[
                styles.optionButton,
                tempProfile.goal === key && styles.optionButtonActive
              ]}
              onPress={() => setTempProfile(prev => ({ ...prev, goal: key as any }))}>
              <Text style={[
                styles.optionText,
                tempProfile.goal === key && styles.optionTextActive
              ]}>
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={() => {
            setIsEditing(false);
            setTempProfile({
              name: userProfile.name,
              age: userProfile.age,
              weight: userProfile.weight,
              height: userProfile.height,
              activityLevel: userProfile.activityLevel,
              goal: userProfile.goal,
            });
          }}>
          <Text style={styles.cancelButtonText}>Отмена</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.saveButton]}
          onPress={handleSaveProfile}>
          <Text style={styles.saveButtonText}>Сохранить</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const bmi = parseFloat(calculateBMI());
  const bmiCategory = getBMICategory(bmi);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Профиль</Text>
        {!isEditing && (
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => setIsEditing(true)}>
            <Edit size={20} color="#10B981" />
          </TouchableOpacity>
        )}
      </View>

      {isLoading ? (
        <View style={[styles.container, styles.loadingContainer]}>
          <Text style={styles.loadingText}>Загрузка...</Text>
        </View>
      ) : (
      isEditing ? renderEditForm() : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.profileCard}>
            <View style={styles.avatarContainer}>
              <View style={styles.avatar}>
                <User size={40} color="#10B981" />
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>
                  {userProfile.name || 'Пользователь'}
                </Text>
                <Text style={styles.profileDetail}>
                  {userProfile.age} лет • {userProfile.weight} кг • {userProfile.height} см
                </Text>
              </View>
            </View>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{calculateBMI()}</Text>
                <Text style={styles.statLabel}>ИМТ</Text>
                <Text style={[styles.statCategory, { color: bmiCategory.color }]}>
                  {bmiCategory.text}
                </Text>
              </View>

              <View style={styles.statItem}>
                <Text style={styles.statValue}>{dailyGoal}</Text>
                <Text style={styles.statLabel}>Дневная цель</Text>
                <Text style={styles.statCategory}>ккал</Text>
              </View>
            </View>
          </View>

          <View style={styles.settingsSection}>
            <Text style={styles.sectionTitle}>Настройки</Text>
            
            <View style={styles.settingsCard}>
              <TouchableOpacity style={styles.settingItem}>
                <View style={styles.settingLeft}>
                  <Target size={20} color="#10B981" />
                  <Text style={styles.settingText}>Цель питания</Text>
                </View>
                <Text style={styles.settingValue}>
                  {goalLabels[userProfile.goal]}
                </Text>
              </TouchableOpacity>

              <View style={styles.separator} />

              <TouchableOpacity style={styles.settingItem}>
                <View style={styles.settingLeft}>
                  <Settings size={20} color="#6B7280" />
                  <Text style={styles.settingText}>Уровень активности</Text>
                </View>
                <Text style={styles.settingValue}>
                  {activityLabels[userProfile.activityLevel]}
                </Text>
              </TouchableOpacity>

              <View style={styles.separator} />

              <TouchableOpacity style={styles.settingItem}>
                <View style={styles.settingLeft}>
                  <Bell size={20} color="#6B7280" />
                  <Text style={styles.settingText}>Напоминания</Text>
                </View>
                <Text style={styles.settingValue}>Включены</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.infoSection}>
            <Text style={styles.sectionTitle}>Информация</Text>
            
            <View style={styles.settingsCard}>
              <TouchableOpacity style={styles.settingItem}>
                <View style={styles.settingLeft}>
                  <HelpCircle size={20} color="#6B7280" />
                  <Text style={styles.settingText}>Справка</Text>
                </View>
              </TouchableOpacity>

              <View style={styles.separator} />

              <TouchableOpacity style={styles.settingItem}>
                <View style={styles.settingLeft}>
                  <Settings size={20} color="#6B7280" />
                  <Text style={styles.settingText}>О приложении</Text>
                </View>
                <Text style={styles.settingValue}>v1.0.0</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      )
      )}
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
  editButton: {
    padding: 8,
  },
  profileCard: {
    marginHorizontal: 24,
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
  avatarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  avatar: {
    width: 80,
    height: 80,
    backgroundColor: '#F0F9F0',
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 4,
  },
  profileDetail: {
    fontSize: 16,
    color: '#6B7280',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#10B981',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  statCategory: {
    fontSize: 12,
    fontWeight: '500',
  },
  settingsSection: {
    marginBottom: 24,
  },
  infoSection: {
    paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginHorizontal: 24,
    marginBottom: 12,
  },
  settingsCard: {
    marginHorizontal: 24,
    backgroundColor: 'white',
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    fontSize: 16,
    color: '#1F2937',
    marginLeft: 12,
  },
  settingValue: {
    fontSize: 14,
    color: '#6B7280',
  },
  separator: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginHorizontal: 16,
  },
  editForm: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputRow: {
    flexDirection: 'row',
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  optionsContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  optionButton: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  optionButtonActive: {
    backgroundColor: '#F0F9F0',
  },
  optionText: {
    fontSize: 16,
    color: '#6B7280',
  },
  optionTextActive: {
    color: '#10B981',
    fontWeight: '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#F3F4F6',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  saveButton: {
    backgroundColor: '#10B981',
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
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