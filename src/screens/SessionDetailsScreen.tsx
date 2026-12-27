import { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { TutorSession } from '../types/tutoring';

type Props = NativeStackScreenProps<
  {
    Home: undefined;
    SessionDetails: { session: TutorSession };
  },
  'SessionDetails'
>;

export default function SessionDetailsScreen({ route }: Props) {
  const { session } = route.params;
  const [booked, setBooked] = useState(false);

const handleBooking = () => {
  setBooked(true);
  Alert.alert(
    'Booking Successful!',
    'You have successfully booked this session.'
  );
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
        <TouchableOpacity
  style={[
    styles.bookButton,
    (booked || session.seats <= 0) && styles.disabledButton,
  ]}
  onPress={handleBooking}
  disabled={booked || session.seats <= 0}
>
  <Text style={styles.bookButtonText}>
    {booked ? 'Already Booked' : session.seats <= 0 ? 'Fully Booked' : 'Book Session'}
  </Text>
</TouchableOpacity>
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
});
