import React from 'react';
import { ScrollView, Text, TouchableOpacity, StyleSheet } from 'react-native';

const YearTabs = ({ years, selected, onSelect }) => (
  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
    {years.map((y) => {
      const active = y === selected;
      return (
        <TouchableOpacity
          key={y}
          style={[styles.tab, active && styles.tabActive]}
          onPress={() => onSelect(y)}
        >
          <Text style={[styles.text, active && styles.textActive]}>{y}</Text>
        </TouchableOpacity>
      );
    })}
  </ScrollView>
);

const styles = StyleSheet.create({
  tab: { paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabActive: { borderBottomColor: '#F16611' },
  text: { fontFamily: 'Poppins_400Regular', fontSize: 13, color: '#D9E0F7' },
  textActive: { fontFamily: 'Poppins_500Medium', color: '#fff' },
});

export default YearTabs;