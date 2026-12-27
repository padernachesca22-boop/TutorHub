
import { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';

import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../../App';
import { supabase } from '../lib/supabase';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'SessionDetails'
>;

export default function SessionDetailsScreen({ route }: Props) {
  const { session } = route.params;

  const [booked, setBooked] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [checkError, setCheckError] = useState(false);

  const checkBooking = async () => {
    setChecking(true);
    setCheckError(false);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;
      if (!user) throw new Error('Please login first.');

      const { data, error } = await supabase
        .from('bookings')
        .select('id')
        .eq('session_id', session.id)
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;

      setBooked(!!data);
    } catch {
      setCheckError(true);
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkBooking();
  }, [session.id]);

  const handleBooking = async () => {
    if (booked || loading || checking || checkError || session.seats <= 0) {
      return;
    }

    setLoading(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user || !user.email) {
        Alert.alert('Error', 'Please login first.');
        return;
      }

      const { error } = await supabase
        .from('bookings')
        .insert({
          session_id: session.id,
          user_id: user.id,
          student_name:
            user.user_metadata?.full_name || 'Student',
          student_email: user.email,
          status: 'Booked',
          checked_in: false,
        });

      if (error) {
        if (error.code === '23505') {
          setBooked(true);
          Alert.alert(
            'Already Booked',
            'You already booked this session.'
          );
          return;
        }

        Alert.alert('Booking Failed', error.message);
        return;
      }

      setBooked(true);

      Alert.alert(
        'Booking Successful!',
        'Your tutoring session has been saved.'
      );
    } catch (error) {
      Alert.alert(
        'Booking Failed',
        error instanceof Error
          ? error.message
          : 'Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>{session.subject}</Text>

        <Text style={styles.category}>{session.category}</Text>

        <Text style={styles.label}>Tutor</Text>
        <Text style={styles.value}>{session.tutor}</Text>

        <Text style={styles.label}>Description</Text>
        <Text style={styles.value}>{session.description}</Text>

        <Text style={styles.label}>Schedule</Text>
        <Text style={styles.value}>
          {session.day} | {session.start_time} - {session.end_time}
        </Text>

        <Text style={styles.label}>Room</Text>
        <Text style={styles.value}>{session.room}</Text>

        <Text style={styles.label}>Available Seats</Text>
        <Text style={styles.value}>{session.seats}</Text>

        {checkError ? (
          <TouchableOpacity
            style={styles.bookButton}
            onPress={checkBooking}
          >
            <Text style={styles.bookButtonText}>
              Retry Booking Check
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[
              styles.bookButton,
              (booked || loading || checking || session.seats <= 0) &&
                styles.disabledButton,
            ]}
            onPress={handleBooking}
            disabled={
              booked ||
              loading ||
              checking ||
              session.seats <= 0
            }
          >
            {loading || checking ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.bookButtonText}>
                {booked
                  ? 'Already Booked'
                  : session.seats <= 0
                  ? 'Fully Booked'
                  : 'Book Session'}
              </Text>
            )}
          </TouchableOpacity>
        )}

        {booked && (
          <Text style={styles.successText}>
            Your booking is confirmed!
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    padding: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 32,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#172554',
  },
  category: {
    fontSize: 16,
    color: '#2563EB',
    marginTop: 6,
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#64748B',
    marginTop: 16,
  },
  value: {
    fontSize: 17,
    color: '#172554',
    marginTop: 5,
  },
  bookButton: {
    backgroundColor: '#172554',
    padding: 16,
    borderRadius: 12,
    marginTop: 24,
    alignItems: 'center',
  },
  bookButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  disabledButton: {
    backgroundColor: '#94A3B8',
  },
  successText: {
    color: '#16A34A',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 12,
  },
});
