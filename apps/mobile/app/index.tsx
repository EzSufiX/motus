import { View, Text, StyleSheet } from 'react-native';
import { Link } from 'expo-router';

export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to Motus</Text>
      <Text style={styles.subtitle}>Your fitness journey starts here</Text>
      <Link href="/(tabs)" style={styles.link}>
        Get Started
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f8fafc',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#1e293b',
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 30,
    color: '#64748b',
  },
  link: {
    fontSize: 18,
    color: '#3b82f6',
    fontWeight: '600',
  },
});
