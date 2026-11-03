import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from 'react-native';
import { TypingEngine, TypingMetrics, TypingResult } from '@typequest/typing-engine';
import { MobileDataService } from '@/lib/data-service';
import { Zap, Target, Clock, RotateCcw, Trophy, CheckCircle2 } from 'lucide-react-native';

const DEFAULT_PRACTICE_TEXT = 'the quick brown fox jumps over the lazy dog while fast typists practice daily with steady rhythm';

export default function MobilePracticeScreen() {
  const [targetText, setTargetText] = useState(DEFAULT_PRACTICE_TEXT);
  const [metrics, setMetrics] = useState<TypingMetrics | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [status, setStatus] = useState<string>('idle');
  const [result, setResult] = useState<TypingResult | null>(null);
  const [xpAwarded, setXpAwarded] = useState(0);

  const engineRef = useRef<TypingEngine | null>(null);
  const inputRef = useRef<TextInput>(null);

  const initSession = () => {
    const engine = new TypingEngine(targetText, {
      mode: 'timed',
      durationSeconds: 60,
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
          mode: 'timed',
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
    initSession();
  }, [targetText]);

  // Periodic timer tick
  useEffect(() => {
    if (status !== 'running') return;
    const interval = setInterval(() => {
      if (engineRef.current && engineRef.current.getStatus() === 'running') {
        engineRef.current.tick();
      }
    }, 500);
    return () => clearInterval(interval);
  }, [status]);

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

  const characters = engineRef.current ? engineRef.current.getCharacters() : [];

  return (
    <View style={styles.container}>
      {/* Live HUD */}
      <View style={styles.hud}>
        <View style={styles.hudItem}>
          <Zap size={16} color="#818CF8" />
          <Text style={styles.hudValue}>{metrics?.netWpm ?? 0}</Text>
          <Text style={styles.hudLabel}>WPM</Text>
        </View>

        <View style={styles.hudItem}>
          <Target size={16} color="#34D399" />
          <Text style={[styles.hudValue, { color: '#34D399' }]}>
            {metrics?.accuracy ?? 100}%
          </Text>
          <Text style={styles.hudLabel}>ACCURACY</Text>
        </View>

        <View style={styles.hudItem}>
          <Clock size={16} color="#A78BFA" />
          <Text style={[styles.hudValue, { color: '#C084FC' }]}>
            {metrics?.remainingSeconds ?? 60}s
          </Text>
          <Text style={styles.hudLabel}>TIME</Text>
        </View>

        <TouchableOpacity onPress={initSession} style={styles.restartBtn}>
          <RotateCcw size={16} color="#94A3B8" />
        </TouchableOpacity>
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
            let textColor = '#64748B'; // pending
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

      {/* Hidden Input to capture keystrokes */}
      <TextInput
        ref={inputRef}
        autoFocus
        autoCorrect={false}
        autoCapitalize="none"
        onKeyPress={handleKeyPress}
        style={styles.hiddenInput}
      />

      <Text style={styles.tipText}>Tap the box to open software keyboard or type via Bluetooth keyboard.</Text>

      {/* Result Modal */}
      {result && (
        <Modal visible transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <View style={styles.trophyIcon}>
                <Trophy size={36} color="#FFFFFF" />
              </View>
              <Text style={styles.modalTitle}>Session Complete!</Text>
              <Text style={styles.xpBadge}>+{xpAwarded} XP Earned</Text>

              <View style={styles.modalStatsGrid}>
                <View style={styles.modalStat}>
                  <Text style={styles.modalStatValue}>{result.metrics.netWpm}</Text>
                  <Text style={styles.modalStatLabel}>Net WPM</Text>
                </View>
                <View style={styles.modalStat}>
                  <Text style={styles.modalStatValue}>{result.metrics.accuracy}%</Text>
                  <Text style={styles.modalStatLabel}>Accuracy</Text>
                </View>
                <View style={styles.modalStat}>
                  <Text style={styles.modalStatValue}>{result.metrics.consistency}%</Text>
                  <Text style={styles.modalStatLabel}>Consistency</Text>
                </View>
              </View>

              <TouchableOpacity onPress={initSession} style={styles.modalBtn}>
                <Text style={styles.modalBtnText}>Practice Again</Text>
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
  hud: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#151E2E',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 16,
  },
  hudItem: {
    alignItems: 'center',
  },
  hudValue: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 2,
  },
  hudLabel: {
    color: '#64748B',
    fontSize: 9,
    fontWeight: '800',
  },
  restartBtn: {
    padding: 8,
    backgroundColor: '#0F172A',
    borderRadius: 12,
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
  tipText: {
    color: '#64748B',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 12,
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
  trophyIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#4F46E5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
  },
  xpBadge: {
    color: '#A78BFA',
    fontSize: 13,
    fontWeight: '800',
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    marginTop: 6,
    marginBottom: 16,
  },
  modalStatsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    backgroundColor: '#0F172A',
    borderRadius: 16,
    padding: 12,
    marginBottom: 20,
  },
  modalStat: {
    flex: 1,
    alignItems: 'center',
  },
  modalStatValue: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '900',
  },
  modalStatLabel: {
    color: '#64748B',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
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
