import React, { useRef, useEffect } from 'react';
import {
  ScrollView,
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  Dimensions,
} from 'react-native';
import { ThemeColors } from '../constants/theme';

interface MonthSelectorProps {
  selectedMonth: number; // 0-11
  selectedYear: number;
  onSelect: (month: number, year: number) => void;
  theme: ThemeColors;
}

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const MonthSelector: React.FC<MonthSelectorProps> = ({
  selectedMonth,
  selectedYear,
  onSelect,
  theme,
}) => {
  const scrollRef = useRef<ScrollView>(null);
  const years = [2024, 2025, 2026];
  
  // Auto-scroll to selected month on mount
  useEffect(() => {
    const yearIndex = years.indexOf(selectedYear);
    if (yearIndex !== -1) {
      // Approximate calculation: Year label (40px) + 12 months (60px each)
      // This is a rough estimate for initial position
      const yearSectionWidth = 40 + (12 * 60);
      const scrollToX = (yearIndex * yearSectionWidth) + (selectedMonth * 60);
      
      // Delay slightly to ensure layout is ready
      setTimeout(() => {
        scrollRef.current?.scrollTo({ x: scrollToX - (Dimensions.get('window').width / 2) + 30, animated: true });
      }, 500);
    }
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: theme.headerBg, borderBottomColor: theme.border }]}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {years.map(year => (
          <View key={year} style={styles.yearSection}>
             <View style={[styles.yearLabelContainer, { backgroundColor: theme.inputBg, borderRightColor: theme.border }]}>
                <Text style={[styles.yearLabel, { color: theme.text }]}>{year}</Text>
             </View>
             <View style={styles.monthsRow}>
                {MONTHS.map((month, index) => {
                  const isActive = selectedMonth === index && selectedYear === year;
                  return (
                    <TouchableOpacity
                      key={`${year}-${month}`}
                      style={[
                        styles.monthBtn,
                        isActive && styles.monthBtnActive
                      ]}
                      onPress={() => onSelect(index, year)}
                    >
                      <Text style={[
                        styles.monthText,
                        { color: theme.text },
                        isActive && { color: theme.textH, fontWeight: '700' }
                      ]}>
                        {month}
                      </Text>
                      {isActive && <View style={[styles.activeIndicator, { backgroundColor: theme.accent }]} />}
                    </TouchableOpacity>
                  );
                })}
             </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
  },
  scrollContent: {
    paddingHorizontal: 0,
    alignItems: 'center',
    height: 60,
  },
  yearSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  yearLabelContainer: {
    paddingHorizontal: 12,
    borderRightWidth: 1,
    height: '100%',
    justifyContent: 'center',
    width: 40,
  },
  yearLabel: {
    fontSize: 10,
    fontWeight: '800',
    transform: [{ rotate: '-90deg' }],
    width: 40,
    textAlign: 'center',
  },
  monthsRow: {
    flexDirection: 'row',
  },
  monthBtn: {
    paddingHorizontal: 12,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 60,
  },
  monthBtnActive: {
  },
  monthText: {
    fontSize: 14,
    fontWeight: '500',
  },
  activeIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 12,
    right: 12,
    height: 3,
    borderRadius: 3,
  }
});

export default MonthSelector;
