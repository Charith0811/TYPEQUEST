import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MobileDataService } from '@/lib/data-service';
import { TypingEngine, TypingMetrics, TypingResult } from '@typequest/typing-engine';
import { Lesson, Exercise } from '@typequest/shared';
import { Target, Zap, Award, CheckCircle2, RotateCcw } from 'lucide-react-native';

export default function MobileLessonPlayerScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [lessonData, setLessonData] = useState<{ lesson: Lesson; exercise: Exercise } | null>(null);
  const [metrics, setMetrics] = useState<TypingMetrics | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [status, setStatus] = useState<string>('idle');
  const [result, setResult] = useState<TypingResult | null>(null);
  const [xpAwarded, setXpAwarded] = useState(0);
  const [loading, setLoading] = useState(true);

  const engineRef = useRef<TypingEngine | null>(null);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (id) {
      MobileDataService.getLesson(id as string).then((data) => {
        setLessonData(data);
        setLoading(false);
      });
    }
  }, [id]);

  const initExercise = () => {
    if (!lessonData) return;
    const engine = new TypingEngine(lessonData.exercise.content, {
      mode: 'lesson',
      minAccuracyRequirement: Number(lessonData.lesson.min_accuracy),
      minWpmRequirement: Number(lessonData.lesson.min_wpm),
    });
    engineRef.current = engine;

    engine.subscribe((state) => {
      setStatus(state.status);
      setCurrentIndex(state.currentIndex);
      setMetrics(state.metrics);

      if (state.status === 'finished') {
        const res = engine.getResult();
        setResult(res);
        MobileDataService.submitSession({
          lessonId: lessonData.lesson.id,
          mode: 'lesson',
          durationSeconds: res.metrics.elapsedSeconds,
          correctChars: res.metrics.correctKeystrokes,
          incorrectChars: res.metrics.incorrectKeystrokes,
          wpm: res.metrics.netWpm,
          accuracy: res.metrics.accuracy,
          consistency: res.metrics.consistency,
        }).then((data) => setXpAwarded(data.xpAwarded));
      }
    });

    setMetrics(engine.getMetrics());
    setCurrentIndex(0);
    setStatus('idle');
    setResult(null);
    inputRef.current?.focus();
  };

  useEffect(() => {
    if (lessonData) {
      initExercise();
    }
  }, [lessonData]);

  const handleKeyPress = (e: any) => {
    if (!engineRef.current || status === 'finished') return;
    const key = e.nativeEvent.key;

    if (key === 'Backspace') {
      engineRef.current.handleBackspace();
      return;
    }

    if (key.length === 1) {
      engineRef.current.handleKeyPress(key);
    }
  };

  if (loading || !lessonData) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  const { lesson, exercise } = lessonData;
  const characters = engineRef.current ? engineRef.current.getCharacters() : [];

  return (
    <View style={styles.container}>
      {/* Criteria Banner */}
      <View style={styles.criteriaBanner}>
        <View style={styles.criteriaPill}>
          <Target size={14} color="#34D399" />
          <Text style={styles.criteriaText}>Min {lesson.min_accuracy}% Acc</Text>
        </View>

        <View style={styles.criteriaPill}>
          <Zap size={14} color="#818CF8" />
          <Text style={styles.criteriaText}>Min {lesson.min_wpm} WPM</Text>
        </View>

        <View style={styles.criteriaPill}>
          <Award size={14} color="#C084FC" />
          <Text style={styles.criteriaText}>+{lesson.xp_reward} XP</Text>
        </View>
      </View>

      {/* Instructions Card */}
      <View style={styles.instructionsCard}>
        <Text style={styles.lessonTitle}>{lesson.title}</Text>
        {exercise.instructions && (
          <Text style={styles.instructionsText}>💡 {exercise.instructions}</Text>
        )}
      </View>

      {/* Typing Display Box */}
      <TouchableOpacity
        activeOpacity={1}
        onPress={() => inputRef.current?.focus()}
        style={styles.typingBox}
      >
        <View style={styles.textFlow}>
          {characters.map((item, idx) => {
            const isCurrent = idx === currentIndex;
            let textColor = '#64748B';
            if (item.status === 'correct') textColor = '#34D399';
            if (item.status === 'incorrect') textColor = '#F87171';

            return (
              <Text
                key={idx}
                style={[
                  styles.char,
                  { color: textColor },
                  isCurrent && styles.currentChar,
                ]}
              >
                {item.targetChar}
              </Text>
            );
          })}
        </View>
      </TouchableOpacity>

      <TextInput
        ref={inputRef}
        autoFocus
        autoCorrect={false}
        autoCapitalize="none"
        onKeyPress={handleKeyPress}
        style={styles.hiddenInput}
      />

      {/* Success Modal */}
      {result && (
        <Modal visible transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <CheckCircle2 size={48} color="#34D399" />
              <Text style={styles.modalTitle}>
                {result.passedRequirements ? 'Lesson Passed!' : 'Practice Complete'}
              </Text>
              <Text style={styles.modalXp}>+{xpAwarded} XP Earned</Text>

              <View style={styles.modalStats}>
                <Text style={styles.modalStatText}>{result.metrics.netWpm} WPM</Text>
                <Text style={styles.modalStatText}>{result.metrics.accuracy}% Accuracy</Text>
              </View>

              <TouchableOpacity
                onPress={() => {
                  setResult(null);
                  router.back();
                }}
                style={styles.modalBtn}
              >
                <Text style={styles.modalBtnText}>Continue Path</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0F19',
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0B0F19',
    alignItems: 'center',
    justifyContent: 'center',
  },
  criteriaBanner: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  criteriaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#151E2E',
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  criteriaText: {
    color: '#CBD5E1',
    fontSize: 11,
    fontWeight: '700',
  },
  instructionsCard: {
    backgroundColor: '#151E2E',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 16,
  },
  lessonTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },
  instructionsText: {
    color: '#818CF8',
    fontSize: 12,
    marginTop: 4,
  },
  typingBox: {
    flex: 1,
    backgroundColor: '#151E2E',
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: '#1E293B',
  },
  textFlow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  char: {
    fontFamily: 'monospace',
    fontSize: 20,
    lineHeight: 32,
  },
  currentChar: {
    backgroundColor: 'rgba(99, 102, 241, 0.3)',
    borderRadius: 4,
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    height: 1,
    width: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#151E2E',
    borderRadius: 28,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
    marginTop: 12,
  },
  modalXp: {
    color: '#A78BFA',
    fontSize: 14,
    fontWeight: '800',
    marginTop: 4,
  },
  modalStats: {
    flexDirection: 'row',
    gap: 20,
    marginVertical: 16,
  },
  modalStatText: {
    color: '#F8FAFC',
    fontSize: 16,
    fontWeight: '800',
  },
  modalBtn: {
    width: '100%',
    backgroundColor: '#4F46E5',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  modalBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
