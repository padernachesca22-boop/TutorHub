
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../App';
import { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';

import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';

import SessionCard from '../components/SessionCard';
import { supabase } from '../lib/supabase';
import type { TutorSession } from '../types/tutoring';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sessions, setSessions] = useState<TutorSession[]>([]);
  const [bookedIds, setBookedIds] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            setLoggingOut(true);

            try {
              const { error } = await supabase.auth.signOut();

              if (error) {
                Alert.alert('Logout Failed', error.message);
              }
            } catch {
              Alert.alert(
                'Logout Failed',
                'Please try again.'
              );
            } finally {
              setLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  const fetchSessions = async () => {
    setLoading(true);
    setError('');

    try {
      const { data, error } = await supabase
        .from('tutoring_sessions')
        .select('*')
        .order('id', { ascending: true });

      if (error) throw error;

      setSessions(data ?? []);

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (user) {
        const {
          data: bookings,
          error: bookingError,
        } = await supabase
          .from('bookings')
          .select('session_id')
          .eq('user_id', user.id);

        if (bookingError) throw bookingError;

        setBookedIds(
          (bookings ?? []).map(
            (booking) => booking.session_id
          )
        );
      } else {
        setBookedIds([]);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load tutoring sessions.'
      );
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchSessions();
    }, [])
  );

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
      <View style={styles.header}>
        <Text style={styles.title}>TutorHub</Text>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={loggingOut}
        >
          <Text style={styles.logoutText}>
            {loggingOut ? 'Logging out...' : 'Logout'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.subtitle}>
        Available Tutoring Sessions
      </Text>

      <TouchableOpacity
        style={styles.myBookingsButton}
        onPress={() => navigation.navigate('MyBookings')}
      >
        <Text style={styles.myBookingsText}>
          My Bookings ({bookedIds.length})
        </Text>
      </TouchableOpacity>

      <TextInput
        style={styles.searchInput}
        placeholder="Search subjects or tutors..."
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

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#172554" />

          <Text style={styles.message}>
            Loading tutoring sessions...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>
            {error}
          </Text>

          <TouchableOpacity
            style={styles.retryButton}
            onPress={fetchSessions}
          >
            <Text style={styles.retryText}>
              Try Again
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          style={{ flex: 1 }}
          data={filteredSessions}
          keyExtractor={(item) => item.id.toString()}
          refreshing={loading}
          onRefresh={fetchSessions}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.message}>
              No tutoring sessions found.
            </Text>
          }
          renderItem={({ item }) => (
            <SessionCard
              session={item}
              booked={bookedIds.includes(item.id)}
              onPress={() =>
                navigation.navigate('SessionDetails', {
                  session: item,
                })
              }
            />
          )}
        />
      )}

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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#172554',
  },
  logoutButton: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  logoutText: {
    color: '#DC2626',
    fontSize: 14,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 16,
    color: '#64748B',
    marginBottom: 16,
  },
  myBookingsButton: {
    backgroundColor: '#172554',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },
  myBookingsText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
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
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  message: {
    color: '#64748B',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 12,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#172554',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
});
