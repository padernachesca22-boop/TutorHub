
import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Alert,
  TextInput,
} from 'react-native';

import SessionCard from './src/components/SessionCard';
import { sessions } from './src/data/sessions';

export default function App() {
  const [search, setSearch] = useState('');

  const filteredSessions = sessions.filter(
    (session) =>
      session.subject.toLowerCase().includes(search.toLowerCase()) ||
session.tutor.toLowerCase().includes(search.toLowerCase())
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

      <FlatList
        data={filteredSessions}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <SessionCard
            session={item}
            booked={false}
            onPress={() => Alert.alert(item.subject)}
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
});
