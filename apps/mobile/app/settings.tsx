import React, { useState } from 'react';
import { View, Text, Switch, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { Volume2, Monitor, Keyboard } from 'lucide-react-native';

export default function MobileSettingsScreen() {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [layout, setLayout] = useState<'qwerty' | 'dvorak'>('qwerty');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Sound Toggle */}
      <View style={styles.section}>
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <Volume2 size={20} color="#818CF8" />
            <Text style={styles.rowLabel}>Sound Feedback</Text>
          </View>
          <Switch
            value={soundEnabled}
            onValueChange={setSoundEnabled}
            trackColor={{ false: '#1E293B', true: '#4F46E5' }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      {/* Theme Toggle */}
      <View style={styles.section}>
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <Monitor size={20} color="#818CF8" />
            <Text style={styles.rowLabel}>Theme Preference</Text>
          </View>
          <View style={styles.segment}>
            <TouchableOpacity
              onPress={() => setTheme('dark')}
              style={[styles.segBtn, theme === 'dark' && styles.segBtnActive]}
            >
              <Text style={[styles.segText, theme === 'dark' && styles.segTextActive]}>Dark</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setTheme('light')}
              style={[styles.segBtn, theme === 'light' && styles.segBtnActive]}
            >
              <Text style={[styles.segText, theme === 'light' && styles.segTextActive]}>Light</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Keyboard Layout */}
      <View style={styles.section}>
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <Keyboard size={20} color="#818CF8" />
            <Text style={styles.rowLabel}>Layout</Text>
          </View>
          <View style={styles.segment}>
            <TouchableOpacity
              onPress={() => setLayout('qwerty')}
              style={[styles.segBtn, layout === 'qwerty' && styles.segBtnActive]}
            >
              <Text style={[styles.segText, layout === 'qwerty' && styles.segTextActive]}>QWERTY</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setLayout('dvorak')}
              style={[styles.segBtn, layout === 'dvorak' && styles.segBtnActive]}
            >
              <Text style={[styles.segText, layout === 'dvorak' && styles.segTextActive]}>Dvorak</Text>
            </TouchableOpacity>
          </View>
        </View>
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
  section: {
    backgroundColor: '#151E2E',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: '#1E293B',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowLabel: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 2,
  },
  segBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  segBtnActive: {
    backgroundColor: '#4F46E5',
  },
  segText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '800',
  },
  segTextActive: {
    color: '#FFFFFF',
  },
});
