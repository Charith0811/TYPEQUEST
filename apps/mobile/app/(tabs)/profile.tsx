import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MobileDataService } from '@/lib/data-service';
import { Profile, getLevelProgress, getLeagueTier } from '@typequest/shared';
import { Flame, Trophy, Award, Settings as SettingsIcon } from 'lucide-react-native';

export default function MobileProfileScreen() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      MobileDataService.getProfile(),
      MobileDataService.getAchievements(),
    ]).then(([p, a]) => {
      setProfile(p);
      setAchievements(a);
      setLoading(false);
    });
  }, []);

  if (loading || !profile) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  const levelInfo = getLevelProgress(profile.total_xp);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Profile Header */}
      <View style={styles.headerCard}>
        <View style={styles.headerTop}>
          <Image source={{ uri: profile.avatar_url || '' }} style={styles.avatar} />
          <TouchableOpacity onPress={() => router.push('/settings')} style={styles.settingsBtn}>
            <SettingsIcon size={20} color="#94A3B8" />
          </TouchableOpacity>
        </View>

        <Text style={styles.displayName}>{profile.display_name || profile.username}</Text>
        <Text style={styles.username}>@{profile.username}</Text>

        <View style={styles.levelRow}>
          <Text style={styles.levelText}>Level {levelInfo.currentLevel} ({getLeagueTier(profile.total_xp)} Tier)</Text>
          <View style={styles.levelBar}>
            <View style={[styles.levelFill, { width: `${levelInfo.progressPercent}%` }]} />
          </View>
        </View>
      </View>

      {/* Stats Summary */}
      <View style={styles.statsGrid}>
        <View style={styles.statBox}>
          <Flame size={24} color="#F59E0B" />
          <Text style={styles.statBoxValue}>{profile.current_streak}</Text>
          <Text style={styles.statBoxLabel}>DAY STREAK</Text>
        </View>

        <View style={styles.statBox}>
          <Trophy size={24} color="#8B5CF6" />
          <Text style={styles.statBoxValue}>{profile.total_xp}</Text>
          <Text style={styles.statBoxLabel}>TOTAL XP</Text>
        </View>

        <View style={styles.statBox}>
          <Award size={24} color="#10B981" />
          <Text style={styles.statBoxValue}>{profile.longest_streak}</Text>
          <Text style={styles.statBoxLabel}>BEST STREAK</Text>
        </View>
      </View>

      {/* Badges Grid */}
      <Text style={styles.sectionTitle}>Achievements</Text>
      <View style={styles.badgesList}>
        {achievements.map(({ achievement, unlocked }) => (
          <View key={achievement.id} style={[styles.badgeCard, !unlocked && { opacity: 0.5 }]}>
            <Award size={22} color={unlocked ? '#6366F1' : '#64748B'} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.badgeTitle}>{achievement.title}</Text>
              <Text style={styles.badgeDesc}>{achievement.description}</Text>
            </View>
            <Text style={styles.badgeReward}>+{achievement.xp_reward} XP</Text>
          </View>
        ))}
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
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0B0F19',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCard: {
    backgroundColor: '#151E2E',
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 16,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: '#6366F1',
  },
  settingsBtn: {
    padding: 8,
    backgroundColor: '#0F172A',
    borderRadius: 12,
  },
  displayName: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
  },
  username: {
    color: '#818CF8',
    fontSize: 12,
    marginTop: 2,
  },
  levelRow: {
    marginTop: 14,
  },
  levelText: {
    color: '#CBD5E1',
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
  },
  levelBar: {
    height: 8,
    backgroundColor: '#0F172A',
    borderRadius: 4,
    overflow: 'hidden',
  },
  levelFill: {
    height: '100%',
    backgroundColor: '#6366F1',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 24,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#151E2E',
    borderRadius: 20,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  statBoxValue: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 6,
  },
  statBoxLabel: {
    color: '#64748B',
    fontSize: 9,
    fontWeight: '800',
    marginTop: 2,
  },
  sectionTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    marginBottom: 12,
  },
  badgesList: {
    gap: 8,
  },
  badgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#151E2E',
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  badgeTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
  badgeDesc: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
  },
  badgeReward: {
    color: '#818CF8',
    fontSize: 12,
    fontWeight: '900',
  },
});
