
import { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import * as Location from 'expo-location';

import {
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';

import { supabase } from '../lib/supabase';
import type { TutorSession } from '../types/tutoring';

type Booking = {
  id: string | number;
  session_id: number;
  status: string;
  checked_in: boolean;
  session: TutorSession;
};

export default function MyBookingsScreen() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [checkingIn, setCheckingIn] = useState<number | null>(null);

  const fetchBookings = async () => {
    setLoading(true);
    setError('');

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error('Please login first.');

      const { data, error } = await supabase
        .from('bookings')
        .select(`
          id,
          session_id,
          status,
          checked_in,
          session:tutoring_sessions(*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const results = (data ?? []).map((item) => ({
        ...item,
        session: Array.isArray(item.session)
          ? item.session[0]
          : item.session,
      }));

      setBookings(
        results.filter((item) => item.session) as Booking[]
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load bookings.'
      );
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchBookings();
    }, [])
  );

  const handleCheckIn = async (booking: Booking) => {
    if (booking.checked_in || checkingIn !== null) {
      return;
    }

    setCheckingIn(booking.session_id);

    try {
      const enabled = await Location.hasServicesEnabledAsync();

      if (!enabled) {
        Alert.alert(
          'GPS Disabled',
          'Please turn on Location Services.'
        );
        return;
      }

      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        Alert.alert(
          'Permission Denied',
          'Please allow location access to check in.'
        );
        return;
      }

      const location =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

      const { latitude, longitude, accuracy } =
        location.coords;

      if (accuracy === null || accuracy > 50) {
        Alert.alert(
          'Weak GPS Signal',
          'Please move to an open area and try again.'
        );
        return;
      }

      const { data, error } = await supabase.rpc(
        'check_in_booking',
        {
          p_session_id: booking.session_id,
          p_lat: latitude,
          p_lng: longitude,
        }
      );

      if (error) {
        Alert.alert('Check-in Failed', error.message);
        return;
      }

      setBookings((previous) =>
        previous.map((item) =>
          item.id === booking.id
            ? { ...item, checked_in: true }
            : item
        )
      );

      Alert.alert(
        'Check-in Successful!',
        `Attendance confirmed. Distance: ${Math.round(Number(data))} meters.`
      );
    } catch (err) {
      Alert.alert(
        'Check-in Failed',
        err instanceof Error
          ? err.message
          : 'Please try again.'
      );
    } finally {
      setCheckingIn(null);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        My Tutoring Sessions
      </Text>

      <Text style={styles.subtitle}>
        View your bookings and check in.
      </Text>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color="#172554"
          />
          <Text style={styles.message}>
            Loading your bookings...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>
            {error}
          </Text>

          <TouchableOpacity
            style={styles.button}
            onPress={fetchBookings}
          >
            <Text style={styles.buttonText}>
              Try Again
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={bookings}
          keyExtractor={(item) => item.id.toString()}
          refreshing={loading}
          onRefresh={fetchBookings}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>
                No Bookings Yet
              </Text>
              <Text style={styles.message}>
                Book a tutoring session to see it here.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.subject}>
                  {item.session.subject}
                </Text>

                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>
                    {item.checked_in
                      ? 'Checked In'
                      : item.status}
                  </Text>
                </View>
              </View>

              <Text style={styles.category}>
                {item.session.category}
              </Text>

              <Text style={styles.label}>Tutor</Text>
              <Text style={styles.value}>
                {item.session.tutor}
              </Text>

              <Text style={styles.label}>Schedule</Text>
              <Text style={styles.value}>
                {item.session.day} |{' '}
                {item.session.start_time} -{' '}
                {item.session.end_time}
              </Text>

              <Text style={styles.label}>Room</Text>
              <Text style={styles.value}>
                {item.session.room}
              </Text>

              <TouchableOpacity
                style={[
                  styles.checkInButton,
                  item.checked_in &&
                    styles.checkedInButton,
                  checkingIn !== null &&
                    !item.checked_in &&
                    styles.disabledButton,
                ]}
                disabled={
                  item.checked_in || checkingIn !== null
                }
                onPress={() => handleCheckIn(item)}
              >
                {checkingIn === item.session_id ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.buttonText}>
                    {item.checked_in
                      ? 'Attendance Confirmed'
                      : 'GPS Check-in'}
                  </Text>
                )}
              </TouchableOpacity>

              {!item.checked_in && (
                <Text style={styles.hint}>
                  You must be within 100 meters
                  of the tutoring location.
                </Text>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    padding: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#172554',
  },
  subtitle: {
    fontSize: 15,
    color: '#64748B',
    marginTop: 5,
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 16,
    marginBottom: 14,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  subject: {
    flex: 1,
    fontSize: 19,
    fontWeight: 'bold',
    color: '#172554',
  },
  category: {
    color: '#2563EB',
    fontSize: 14,
    marginTop: 5,
  },
  statusBadge: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    color: '#15803D',
    fontSize: 12,
    fontWeight: 'bold',
  },
  label: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#64748B',
    marginTop: 14,
  },
  value: {
    fontSize: 15,
    color: '#172554',
    marginTop: 4,
  },
  checkInButton: {
    backgroundColor: '#172554',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 18,
  },
  checkedInButton: {
    backgroundColor: '#16A34A',
  },
  disabledButton: {
    backgroundColor: '#94A3B8',
  },
  hint: {
    color: '#64748B',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  message: {
    fontSize: 15,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 12,
  },
  errorText: {
    color: '#DC2626',
    textAlign: 'center',
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#172554',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 60,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#172554',
  },
});
