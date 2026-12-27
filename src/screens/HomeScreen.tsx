import { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../App';
import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from 'react-native';

import SessionCard from '../components/SessionCard';
import { sessions } from '../data/sessions';
type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

const categories = [
  'All',
  ...new Set(sessions.map((session) => session.category)),
];

  const filteredSessions = sessions.filter(
  (session) =>
    (
      session.subject.toLowerCase().includes(search.toLowerCase()) ||
      session.tutor.toLowerCase().includes(search.toLowerCase())
    ) &&
    (category === 'All' || session.category === category)
);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>TutorHub</Text>

      <Text style={styles.subtitle}>
        Available Tutoring Sessions
      </Text>

      <TextInput
        style={styles.searchInput}
        placeholder="Search subjects..."
        value={search}
        onChangeText={setSearch}
      />
      <View style={styles.categoryContainer}>
  <ScrollView
  horizontal
  showsHorizontalScrollIndicator={false}
  contentContainerStyle={{ alignItems: 'center' }}
>
    {categories.map((item) => (
      <TouchableOpacity
        key={item}
        style={[
          styles.categoryButton,
          category === item && styles.activeCategory,
        ]}
        onPress={() => setCategory(item)}
      >
        <Text
          style={[
            styles.categoryText,
            category === item && styles.activeCategoryText,
          ]}
        >
          {item}
        </Text>
      </TouchableOpacity>
    ))}
  </ScrollView>
</View>

      <FlatList
      style={{ flex: 1 }}
        data={filteredSessions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <SessionCard
            session={item}
            booked={false}
            onPress={() =>
  navigation.navigate('SessionDetails', { session: item })
}
          />
        )}
      />

      <StatusBar style="dark" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    paddingTop: 60,
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#172554',
  },
  subtitle: {
    fontSize: 16,
    color: '#64748B',
    marginBottom: 20,
  },
  searchInput: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 16,
  },
  categoryContainer: {
  height: 44,
  marginBottom: 16,
},
categoryButton: {
  backgroundColor: '#FFFFFF',
  paddingHorizontal: 16,
  paddingVertical: 10,
  borderRadius: 20,
  marginRight: 8,
},
activeCategory: {
  backgroundColor: '#172554',
},
categoryText: {
  color: '#172554',
  fontWeight: '600',
},
activeCategoryText: {
  color: '#FFFFFF',
},
});
