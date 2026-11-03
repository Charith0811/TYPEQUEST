import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MobileDataService } from '@/lib/data-service';
import {
  Profile,
  LessonProgress,
  LEARNING_STAGES,
  SEED_COURSES,
} from '@typequest/shared';
import { Check, Lock, Play, Flame, Trophy } from 'lucide-react-native';

export default function MobileLearnScreen() {
  const router = useRouter();
  const [courses, setCourses] = useState<typeof SEED_COURSES>(SEED_COURSES);
  const [progress, setProgress] = useState<Record<string, LessonProgress>>({});
  const [profile, setProfile] = useState<Profile | null>(null);
  const [selectedStage, setSelectedStage] = useState<number>(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      MobileDataService.getCurriculum(),
      MobileDataService.getLessonProgress(),
      MobileDataService.getProfile(),
    ]).then(([c, p, prof]) => {
      setCourses(c);
      setProgress(p);
      setProfile(prof);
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

  const activeCourse = courses.find((c) => c.stage_number === selectedStage) || courses[0];
  const stageMeta = LEARNING_STAGES.find((s) => s.stageNumber === selectedStage) || LEARNING_STAGES[0];
  const isStageUnlocked = profile.total_xp >= stageMeta.requiredXpToUnlock;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Top Header Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statPill}>
          <Flame color="#F59E0B" size={16} />
          <Text style={styles.statPillText}>{profile.current_streak} Day Streak</Text>
        </View>

        <View style={styles.statPill}>
          <Trophy color="#8B5CF6" size={16} />
          <Text style={styles.statPillText}>{profile.total_xp} XP</Text>
        </View>
      </View>

      {/* Stage Selector Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.stageTabs}>
        {LEARNING_STAGES.map((stg) => {
          const isSelected = stg.stageNumber === selectedStage;
          const isUnlocked = profile.total_xp >= stg.requiredXpToUnlock;

          return (
            <TouchableOpacity
              key={stg.stageNumber}
              onPress={() => setSelectedStage(stg.stageNumber)}
              style={[
                styles.stageTab,
                isSelected && styles.stageTabSelected,
                !isUnlocked && styles.stageTabLocked,
              ]}
            >
              <Text
                style={[
                  styles.stageTabText,
                  isSelected && styles.stageTabTextSelected,
                  !isUnlocked && styles.stageTabTextLocked,
                ]}
              >
                {stg.title}
              </Text>
              {!isUnlocked && <Lock size={12} color="#64748B" style={{ marginLeft: 4 }} />}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Stage Banner */}
      <View style={styles.stageBanner}>
        <Text style={styles.stageSubtitle}>
          STAGE {stageMeta.stageNumber} • {stageMeta.subtitle.toUpperCase()}
        </Text>
        <Text style={styles.stageTitle}>{activeCourse.title}</Text>
        <Text style={styles.stageDesc}>{activeCourse.description}</Text>
      </View>

      {/* Learning Path Nodes */}
      <View style={styles.pathContainer}>
        {activeCourse.units.map((unit) => (
          <View key={unit.id} style={styles.unitSection}>
            <View style={styles.unitCard}>
              <Text style={styles.unitBadge}>UNIT {unit.position}</Text>
              <Text style={styles.unitTitle}>{unit.title}</Text>
              <Text style={styles.unitDesc}>{unit.description}</Text>
            </View>

            <View style={styles.nodeColumn}>
              {unit.lessons.map((lesson, idx) => {
                const prog = progress[lesson.id];
                const isCompleted = prog?.completed;

                let isUnlocked = isStageUnlocked;
                if (isUnlocked && idx > 0) {
                  const prevLesson = unit.lessons[idx - 1];
                  isUnlocked = !!progress[prevLesson.id]?.completed;
                }

                // Winding offset
                const offsets = [0, 36, 0, -36];
                const xOffset = offsets[idx % offsets.length];

                return (
                  <View
                    key={lesson.id}
                    style={[styles.nodeWrapper, { transform: [{ translateX: xOffset }] }]}
                  >
                    <TouchableOpacity
                      disabled={!isUnlocked}
                      onPress={() => router.push(`/lesson/${lesson.id}`)}
                      style={[
                        styles.lessonNode,
                        isCompleted && styles.lessonNodeCompleted,
                        isUnlocked && !isCompleted && styles.lessonNodeActive,
                        !isUnlocked && styles.lessonNodeLocked,
                      ]}
                    >
                      {isCompleted ? (
                        <Check color="#FFFFFF" size={28} />
                      ) : isUnlocked ? (
                        <Play color="#FFFFFF" size={24} fill="#FFFFFF" />
                      ) : (
                        <Lock color="#475569" size={20} />
                      )}
                    </TouchableOpacity>

                    <Text style={styles.lessonLabel} numberOfLines={1}>
                      {lesson.title}
                    </Text>
                  </View>
                );
              })}
            </View>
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
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#151E2E',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  statPillText: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '700',
  },
  stageTabs: {
    marginBottom: 16,
  },
  stageTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: '#151E2E',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginRight: 8,
  },
  stageTabSelected: {
    backgroundColor: '#4F46E5',
    borderColor: '#6366F1',
  },
  stageTabLocked: {
    opacity: 0.6,
  },
  stageTabText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '700',
  },
  stageTabTextSelected: {
    color: '#FFFFFF',
  },
  stageTabTextLocked: {
    color: '#64748B',
  },
  stageBanner: {
    backgroundColor: '#151E2E',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 24,
  },
  stageSubtitle: {
    color: '#818CF8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  stageTitle: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 4,
  },
  stageDesc: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 4,
  },
  pathContainer: {
    alignItems: 'center',
  },
  unitSection: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 24,
  },
  unitCard: {
    width: '100%',
    backgroundColor: '#121A2A',
    borderRadius: 16,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 20,
  },
  unitBadge: {
    color: '#818CF8',
    fontSize: 10,
    fontWeight: '900',
  },
  unitTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    marginTop: 2,
  },
  unitDesc: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2,
  },
  nodeColumn: {
    alignItems: 'center',
    gap: 20,
  },
  nodeWrapper: {
    alignItems: 'center',
    width: 140,
  },
  lessonNode: {
    width: 68,
    height: 68,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
  },
  lessonNodeCompleted: {
    backgroundColor: '#10B981',
    borderColor: '#34D399',
  },
  lessonNodeActive: {
    backgroundColor: '#4F46E5',
    borderColor: '#818CF8',
  },
  lessonNodeLocked: {
    backgroundColor: '#151E2E',
    borderColor: '#1E293B',
  },
  lessonLabel: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 6,
    textAlign: 'center',
  },
});
