import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Keyboard,
  Platform,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';

const { width } = Dimensions.get('window');
const cx = width / 2;

const EDGE = 26;         // bar height at the screen edges
const SHOULDER = 14;     // highest point, just before the scoop
const DEPTH = 56;        // bottom of the scoop
const TABS_TOP = 62;     // where the icon row starts
const TABS_H = 60;       // icon row height (circle + label)
const SHOW_LABEL = true; // set false to hide the active label

// Tab names or screen names (inside stacks) where the plus button is hidden
const HIDE_PLUS_ON = [
  'PunchinStack',
  'PunchinScreen',
  'TeamScreen',
'AttendanceHistoryScreen',
 'AttendanceScreen',   
  // 'TaskUpdateScreen',
  // 'LeaveDetails',
  // 'ReimbursementDetails',
];
const SHOW_PLUS_ONLY_ON = {
  CalendarScreen: 'ScheduleReminderScreen',
};

const TAB_CONFIG = {
  PunchinStack:       { icon: 'home-outline',          label: 'Home' },
  CalendarScreen:     { icon: 'calendar-outline',      label: 'Calendar' },
  LeaveStack:         { icon: 'document-text-outline', label: 'Leave' },
  TaskUpdateScreen:   { icon: 'list-outline',          label: 'Task' },
  ReimbursementStack: { icon: 'cash-outline',          label: 'Reimbursement' },
};

const CustomTabBar = ({ state, navigation, onPlusPress }) => {
  const insets = useSafeAreaInsets();
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  // Hide the bar while the keyboard is open
  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener(hideEvent, () => setKeyboardVisible(false));

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const totalH = TABS_TOP + TABS_H + insets.bottom;

  // Active tab, plus the focused screen inside its stack (if any)
  const activeTab = state.routes[state.index];
  const activeScreen = getFocusedRouteNameFromRoute(activeTab) ?? activeTab.name;
  const onlyScreen = SHOW_PLUS_ONLY_ON[activeTab.name];

const showPlus = onlyScreen
  ? activeScreen === onlyScreen
  : !HIDE_PLUS_ON.includes(activeScreen) && !HIDE_PLUS_ON.includes(activeTab.name);

  const scoop = `
    C ${cx - 70} ${SHOULDER - 3} ${cx - 62} ${SHOULDER} ${cx - 55} 28
    C ${cx - 48} 46 ${cx - 42} ${DEPTH} ${cx - 24} ${DEPTH}
    L ${cx + 24} ${DEPTH}
    C ${cx + 42} ${DEPTH} ${cx + 48} 46 ${cx + 55} 28
    C ${cx + 62} ${SHOULDER} ${cx + 70} ${SHOULDER - 3} ${cx + 88} ${SHOULDER}
  `;

  const barPath = `
    M0 ${EDGE}
    L${cx - 88} ${SHOULDER}
    ${scoop}
    L${width} ${EDGE}
    V${totalH} H0 Z
  `;

  // Must stay below all hooks
  if (keyboardVisible) return null;

  return (
    <View style={[styles.wrapper, { height: totalH }]}>
      <Svg width={width} height={totalH} style={StyleSheet.absoluteFill}>
        <Path d={barPath} fill="#E8E8E8" transform="translate(0 -2)" />
        <Path d={barPath} fill="#fff" />
      </Svg>

      {showPlus && (
        <TouchableOpacity
          style={[styles.plusButton, { left: cx - 22 }]}
          activeOpacity={0.85}
          onPress={() => onPlusPress?.(activeTab.name)}
        >
          <Ionicons name="add" size={30} color="#fff" />
        </TouchableOpacity>
      )}

      <View style={[styles.row, { top: TABS_TOP, height: TABS_H }]}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const cfg = TAB_CONFIG[route.name] || { icon: 'ellipse-outline', label: route.name };

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
          };

          return (
            <TouchableOpacity
              key={route.key}
              style={styles.item}
              onPress={onPress}
              activeOpacity={0.8}
            >
              <View style={[styles.circle, focused && styles.circleActive]}>
                <Ionicons
                  name={cfg.icon}
                  size={20}
                  color={focused ? '#fff' : '#000'}
                />
              </View>
              {SHOW_LABEL && (
                <Text
                  numberOfLines={1}
                  style={[styles.label, !focused && styles.labelHidden]}
                >
                  {cfg.label}
                </Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  row: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  item: { flex: 1, alignItems: 'center' },
  circle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FDF5F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleActive: { backgroundColor: '#F16611' },
  label: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 10,
    color: '#000',
    marginTop: 4,
    width: '100%',
    textAlign: 'center',
  },
  labelHidden: { opacity: 0 },

  plusButton: {
    position: 'absolute',
    top: 8,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2F4FBF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
});

export default CustomTabBar;