import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function ExploreScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>Explore Heritage</Text>
          <Text style={styles.subtitle}>Discover your family history</Text>
        </View>

        <View style={styles.cardContainer}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Family Tree</Text>
            <Text style={styles.cardDescription}>
              Explore your lineage and connections
            </Text>
            <View style={styles.stats}>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>24</Text>
                <Text style={styles.statLabel}>Members</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>5</Text>
                <Text style={styles.statLabel}>Generations</Text>
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Gotra Explorer</Text>
            <Text style={styles.cardDescription}>
              Learn about your ancestral lineage
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Find Lost Family</Text>
            <Text style={styles.cardDescription}>
              Connect with distant relatives
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Timeline View</Text>
            <Text style={styles.cardDescription}>
              See your family history chronologically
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
    borderLeftColor: '#C66C2C',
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
    marginBottom: 12,
  },
  stats: {
    flexDirection: 'row',
    gap: 16,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
    padding: 12,
    backgroundColor: '#F3EFE9',
    borderRadius: 8,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4C5C3F',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#A7A7A7',
  },
});