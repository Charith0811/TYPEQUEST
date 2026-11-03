import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { MobileDataService } from '@/lib/data-service';
import { LeaderboardEntry } from '@typequest/shared';
import { Trophy, Award } from 'lucide-react-native';

export default function MobileLeaderboardScreen() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    MobileDataService.getLeaderboard().then((data) => {
      setEntries(data);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* League Header */}
      <View style={styles.leagueBanner}>
        <Trophy color="#FBBF24" size={24} />
        <View style={{ marginLeft: 12 }}>
          <Text style={styles.leagueTitle}>Diamond League</Text>
          <Text style={styles.leagueSubtitle}>Top 3 typists earn promotion this week</Text>
        </View>
      </View>

      {/* Rankings List */}
      <View style={styles.list}>
        {entries.map((item) => {
          const isUser = item.user_id === 'mobile-user-1234';

          return (
            <View
              key={item.user_id}
              style={[styles.itemCard, isUser && styles.itemCardUser]}
            >
              <Text style={styles.rank}>{item.rank}</Text>
              <Image source={{ uri: item.avatar_url || '' }} style={styles.avatar} />
              <View style={styles.nameBlock}>
                <Text style={styles.displayName}>{item.display_name}</Text>
                <Text style={styles.username}>@{item.username}</Text>
              </View>
              <Text style={styles.xpText}>{item.weekly_xp} XP</Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0F19',
  },
  content: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0B0F19',
    alignItems: 'center',
    justifyContent: 'center',
  },
  leagueBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#151E2E',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 16,
  },
  leagueTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
  },
  leagueSubtitle: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
  },
  list: {
    gap: 8,
  },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#151E2E',
    borderRadius: 18,
    padding: 12,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  itemCardUser: {
    backgroundColor: 'rgba(79, 70, 229, 0.15)',
    borderColor: '#6366F1',
  },
  rank: {
    color: '#94A3B8',
    fontSize: 15,
    fontWeight: '800',
    width: 28,
    textAlign: 'center',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginHorizontal: 8,
  },
  nameBlock: {
    flex: 1,
  },
  displayName: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  username: {
    color: '#64748B',
    fontSize: 11,
  },
  xpText: {
    color: '#818CF8',
    fontSize: 14,
    fontWeight: '900',
  },
});
