import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function RitualsScreen() {
  const upcomingRituals = [
    { id: 1, name: 'Pitru Paksha', date: '2024-09-26', time: '07:00 AM', pandit: 'Pandit Rajendra Sharma' },
    { id: 2, name: 'Diwali Puja', date: '2024-11-12', time: '06:00 PM', pandit: 'Pandit Mohan Das' },
    { id: 3, name: 'Satyanarayana Vrat', date: '2024-12-15', time: '10:00 AM', pandit: 'Pandit Suresh Kumar' },
  ];

  const completedRituals = [
    { id: 1, name: 'Ganesh Chaturthi', date: '2024-08-31', rating: 5 },
    { id: 2, name: 'Janmashtami', date: '2024-08-26', rating: 4.8 },
    { id: 3, name: 'Raksha Bandhan', date: '2024-08-19', rating: 4.9 },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>My Rituals</Text>
          <Text style={styles.subtitle}>Track your spiritual journey</Text>
        </View>

        {/* Upcoming Rituals */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming Rituals</Text>
          {upcomingRituals.map((ritual) => (
            <TouchableOpacity key={ritual.id} style={styles.ritualCard}>
              <View style={styles.ritualHeader}>
                <Text style={styles.ritualName}>{ritual.name}</Text>
                <View style={styles.statusBadge}>
                  <Text style={styles.statusText}>Upcoming</Text>
                </View>
              </View>
              <Text style={styles.ritualDate}>{ritual.date} at {ritual.time}</Text>
              <Text style={styles.ritualPandit}>Pandit: {ritual.pandit}</Text>
              <View style={styles.actionButtons}>
                <TouchableOpacity style={styles.detailsButton}>
                  <Text style={styles.detailsButtonText}>View Details</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.contactButton}>
                  <Text style={styles.contactButtonText}>Contact Pandit</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Completed Rituals */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Completed Rituals</Text>
          {completedRituals.map((ritual) => (
            <TouchableOpacity key={ritual.id} style={[styles.ritualCard, styles.completedCard]}>
              <View style={styles.ritualHeader}>
                <Text style={styles.ritualName}>{ritual.name}</Text>
                <View style={styles.ratingContainer}>
                  <Text style={styles.rating}>⭐ {ritual.rating}</Text>
                </View>
              </View>
              <Text style={styles.ritualDate}>{ritual.date}</Text>
              <TouchableOpacity style={styles.reviewButton}>
                <Text style={styles.reviewButtonText}>View Certificate</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.bookButton}>
          <Text style={styles.bookButtonText}>+ Book New Ritual</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FDF9F3',
  },
  scrollView: {
    flex: 1,
    paddingHorizontal: 16,
  },
  header: {
    paddingVertical: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2E2E2E',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#A7A7A7',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#2E2E2E',
    marginBottom: 16,
  },
  ritualCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    borderLeftWidth: 4,
    borderLeftColor: '#C66C2C',
  },
  completedCard: {
    borderLeftColor: '#4C5C3F',
  },
  ritualHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  ritualName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E2E2E',
    flex: 1,
  },
  statusBadge: {
    backgroundColor: '#C66C2C',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  ratingContainer: {
    backgroundColor: '#4C5C3F',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  rating: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  ritualDate: {
    fontSize: 14,
    color: '#A7A7A7',
    marginBottom: 4,
  },
  ritualPandit: {
    fontSize: 14,
    color: '#A7A7A7',
    marginBottom: 12,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  detailsButton: {
    flex: 1,
    backgroundColor: '#F3EFE9',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  detailsButtonText: {
    color: '#4C5C3F',
    fontSize: 14,
    fontWeight: '600',
  },
  contactButton: {
    flex: 1,
    backgroundColor: '#C66C2C',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  contactButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  reviewButton: {
    backgroundColor: '#4C5C3F',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  reviewButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  bookButton: {
    backgroundColor: '#C66C2C',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginVertical: 24,
  },
  bookButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});