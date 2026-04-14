import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function DashboardScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>Dashboard</Text>
          <Text style={styles.subtitle}>Welcome to Heritage Mobile</Text>
        </View>

        <View style={styles.cardContainer}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Family Tree</Text>
            <Text style={styles.cardDescription}>
              Explore your family heritage
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Upcoming Rituals</Text>
            <Text style={styles.cardDescription}>
              View scheduled ceremonies
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Memory Vault</Text>
            <Text style={styles.cardDescription}>
              Preserve family memories
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FDF9F3', // Pale Cream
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
    color: '#2E2E2E', // Charcoal Black
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#A7A7A7', // Soft Gray
  },
  cardContainer: {
    gap: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    borderLeftWidth: 4,
    borderLeftColor: '#4C5C3F', // Forest Green
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2E2E2E',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#A7A7A7',
    lineHeight: 20,
  },
});