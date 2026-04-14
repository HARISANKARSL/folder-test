import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function VaultScreen() {
  const memories = [
    { id: 1, title: 'Wedding Day', type: 'photo', date: '1995-02-14' },
    { id: 2, title: 'Birthday Celebration', type: 'video', date: '2023-08-15' },
    { id: 3, title: 'Family Gathering', type: 'photo', date: '2023-12-25' },
    { id: 4, title: 'Festival Moments', type: 'photo', date: '2024-01-15' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.title}>Memory Vault</Text>
          <Text style={styles.subtitle}>Preserve your family memories</Text>
        </View>

        <View style={styles.stats}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>47</Text>
            <Text style={styles.statLabel}>Total Memories</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>32</Text>
            <Text style={styles.statLabel}>Photos</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>15</Text>
            <Text style={styles.statLabel}>Videos</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Memories</Text>
          <View style={styles.memoryGrid}>
            {memories.map((memory) => (
              <TouchableOpacity key={memory.id} style={styles.memoryCard}>
                <View style={styles.memoryThumbnail}>
                  <Text style={styles.memoryType}>
                    {memory.type === 'photo' ? '📷' : '🎥'}
                  </Text>
                </View>
                <View style={styles.memoryInfo}>
                  <Text style={styles.memoryTitle}>{memory.title}</Text>
                  <Text style={styles.memoryDate}>{memory.date}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity style={styles.addButton}>
          <Text style={styles.addButtonText}>+ Add New Memory</Text>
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
  stats: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4C5C3F',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#A7A7A7',
    textAlign: 'center',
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
  memoryGrid: {
    gap: 12,
  },
  memoryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  memoryThumbnail: {
    width: 60,
    height: 60,
    backgroundColor: '#F3EFE9',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  memoryType: {
    fontSize: 24,
  },
  memoryInfo: {
    flex: 1,
  },
  memoryTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2E2E2E',
    marginBottom: 4,
  },
  memoryDate: {
    fontSize: 14,
    color: '#A7A7A7',
  },
  addButton: {
    backgroundColor: '#C66C2C',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginVertical: 24,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});