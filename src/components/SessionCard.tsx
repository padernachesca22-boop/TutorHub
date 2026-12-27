import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from 'react-native';

import type { TutorSession } from '../types/tutoring';
type SessionCardProps = {
  session: TutorSession;
  booked: boolean;
  onPress: () => void;
};
export default function SessionCard({
  session,
  booked,
  onPress,
}: SessionCardProps) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View>
        <Text style={styles.subject}>{session.subject}</Text>
        <Text style={styles.tutor}>{session.tutor}</Text>
        <Text>{session.category}</Text>
        <Text>
          {session.day} | {session.start_time} - {session.end_time}
        </Text>
        <Text style={styles.description}>{session.description}</Text>
        <Text>{session.room}</Text>
        <Text>Available seats: {session.seats}</Text>

        {booked && <Text style={styles.booked}>Booked</Text>}
      </View>
    </Pressable>
  );
}
const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 3,
  },
  subject: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#172554',
  },
  tutor: {
    fontSize: 14,
    color: '#64748B',
    marginTop: 4,
  },
  description: {
    fontSize: 14,
    color: '#475569',
    marginTop: 8,
  },
  booked: {
    color: '#f322cc',
    fontWeight: 'bold',
    marginTop: 8,
  },
});