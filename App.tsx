import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Alert,
} from 'react-native';

import SessionCard from './src/components/SessionCard';
import { sessions } from './src/data/sessions';
export default function App() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>TutorHub</Text>
      <Text style={styles.subtitle}>
        Available Tutoring Sessions
      </Text>

      <FlatList
        data={sessions}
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
});