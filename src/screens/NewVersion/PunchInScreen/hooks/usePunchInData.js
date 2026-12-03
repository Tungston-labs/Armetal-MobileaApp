import { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import authAxios from '@/src/utils/authAxios';
import { normalizeMediaUri } from '@/src/utils/mediaSource';
import useRefreshOnReconnect from '@/src/hooks/useRefreshOnReconnect';
import {
  buildHolidayLookup,
  formatHours,
  formatTime,
} from '../utils/attendanceHelpers';
import usePunchAction from './usePunchAction';

export default function usePunchInData() {
  const mediaToken = useSelector((state) => state.auth.accessToken);
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [totalHours, setTotalHours] = useState('00:00 Hrs');
  const [thisMonthSummary, setThisMonthSummary] = useState(null);
  const [calendarSummary, setCalendarSummary] = useState(null);
  const [holidayLookup, setHolidayLookup] = useState({});
  const [departmentMembers, setDepartmentMembers] = useState([]);
  const [pendingLeaves, setPendingLeaves] = useState(0);
  const [punchedIn, setPunchedIn] = useState(false);
  const [showDisclosure, setShowDisclosure] = useState(false);
  const [companyLogoUri, setCompanyLogoUri] = useState(null);
  const [companyLogoSvgXml, setCompanyLogoSvgXml] = useState(null);
  const [profileImageFailed, setProfileImageFailed] = useState(false);
  const [currentTime, setCurrentTime] = useState(() => new Date());
  const [selectedMonth, setSelectedMonth] = useState({
    year: currentYear,
    month: currentMonth,
  });
  const selectedMonthRef = useRef(selectedMonth);
  selectedMonthRef.current = selectedMonth;

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const fetchEmployeeProfile = useCallback(async () => {
    const profileRes = await authAxios.get('/profile/');
    const profile = profileRes.data;
    setEmployee(profile);
    setCompanyLogoUri(normalizeMediaUri(profile?.company_logo));
    setCompanyLogoSvgXml(null);
    setProfileImageFailed(false);
    return profile;
  }, []);

  const fetchTodayAttendance = useCallback(async () => {
    try {
      const res = await authAxios.get('/attendance/today/');
      const data = res.data || {};
      const nextSessions = data.sessions || [];
      setSessions(nextSessions);
      setTotalHours(formatHours(data.total_hours));

      if (nextSessions.length > 0) {
        const last = nextSessions[nextSessions.length - 1];
        setPunchedIn(Boolean(last?.time_in && !last?.time_out));
      }
    } catch (_err) {
      // Handled silently on refresh
    }
  }, []);

  const fetchMonthlySummary = useCallback(
    async (year = currentYear, month = currentMonth) => {
      try {
        const isCurrentMonth = year === currentYear && month === currentMonth;
        const response = await authAxios.get(
          '/employee-monthly-summary/',
          isCurrentMonth ? undefined : { params: { year, month: month + 1 } },
        );
        const data = response.data || null;
        setCalendarSummary(data);
        if (isCurrentMonth) {
          setThisMonthSummary(data);
        }
      } catch (_error) {
        setCalendarSummary(null);
      }
    },
    [currentMonth, currentYear],
  );

  const fetchHolidays = useCallback(async () => {
    try {
      const res = await authAxios.get('/holidays/employee/');
      const list = res.data?.results ?? res.data ?? [];
      setHolidayLookup(buildHolidayLookup(list));
    } catch (_error) {
      // Holidays lookup optional fallback
    }
  }, []);

  const fetchLeaveCount = useCallback(async () => {
    try {
      const res = await authAxios.get('/leave/summary/');
      setPendingLeaves(res.data?.total_leave || 0);
    } catch (_err) {
      // Optional badge count
    }
  }, []);

  const fetchDepartmentMembers = useCallback(async () => {
    try {
      const res = await authAxios.get('/employees/my-department/');
      const members = Array.isArray(res.data?.members) ? res.data.members : [];
      const head = res.data?.head;
      const combined = head?.dob ? [...members, head] : members;
      setDepartmentMembers(combined);
    } catch (_err) {
      // Department birthdays also arrive from /employee-monthly-summary/
    }
  }, []);

  const initializeHomeData = useCallback(
    async ({ showLoader = false } = {}) => {
      if (showLoader) setLoading(true);
      try {
        const storedPunch = await AsyncStorage.getItem('punchedIn');
        setPunchedIn(storedPunch === 'true');

        await Promise.allSettled([
          fetchEmployeeProfile(),
          fetchTodayAttendance(),
          fetchMonthlySummary(
            selectedMonthRef.current.year,
            selectedMonthRef.current.month,
          ),
          fetchHolidays(),
          fetchDepartmentMembers(),
          fetchLeaveCount(),
        ]);
      } catch (_err) {
        // Initialization settles per-request
      } finally {
        setLoading(false);
      }
    },
    [
      fetchDepartmentMembers,
      fetchEmployeeProfile,
      fetchHolidays,
      fetchLeaveCount,
      fetchMonthlySummary,
      fetchTodayAttendance,
    ],
  );

  useEffect(() => {
    initializeHomeData({ showLoader: true });
  }, [initializeHomeData]);

  useRefreshOnReconnect(() => initializeHomeData({ showLoader: false }));

  useEffect(() => {
    const normalizeWhiteSvgForLightHeader = (xml) => {
      if (typeof xml !== 'string') return null;
      const hasDarkColor =
        /(fill|stroke)\s*=\s*["']#(?!f{3,6}\b)[0-9a-fA-F]{3,6}["']/i.test(xml);
      if (hasDarkColor) return xml;
      return xml.replace(
        /(fill|stroke)\s*=\s*["'](#fff(?:fff)?|white)["']/gi,
        '$1="#1E293B"',
      );
    };

    const loadCompanyLogoSvg = async () => {
      const cleanPath = companyLogoUri?.split('?')[0]?.toLowerCase();
      if (!cleanPath?.endsWith('.svg')) {
        setCompanyLogoSvgXml(null);
        return;
      }
      try {
        const response = await authAxios.get(companyLogoUri, {
          responseType: 'text',
        });
        setCompanyLogoSvgXml(normalizeWhiteSvgForLightHeader(response.data));
      } catch (_error) {
        try {
          const publicRes = await axios.get(companyLogoUri, {
            responseType: 'text',
          });
          setCompanyLogoSvgXml(normalizeWhiteSvgForLightHeader(publicRes.data));
        } catch (_fallbackErr) {
          setCompanyLogoSvgXml(null);
        }
      }
    };
    loadCompanyLogoSvg();
  }, [companyLogoUri]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await initializeHomeData({ showLoader: false });
    setRefreshing(false);
  }, [initializeHomeData]);

  const changeMonth = useCallback(
    (delta) => {
      setSelectedMonth((prev) => {
        const nextDate = new Date(prev.year, prev.month + delta, 1);
        const year = nextDate.getFullYear();
        const month = nextDate.getMonth();
        fetchMonthlySummary(year, month);
        return { year, month };
      });
    },
    [fetchMonthlySummary],
  );

  const { punching, punchFeedback, handlePunch } = usePunchAction({
    employee,
    fetchEmployeeProfile,
    fetchTodayAttendance,
    fetchMonthlySummary,
    selectedMonthRef,
    setPunchedIn,
  });

  const latestSession =
    Array.isArray(sessions) && sessions.length > 0
      ? sessions[sessions.length - 1]
      : null;

  return {
    employee,
    mediaToken,
    loading,
    refreshing,
    onRefresh,
    punching,
    punchFeedback,
    punchedIn,
    showDisclosure,
    setShowDisclosure,
    companyLogoUri,
    companyLogoSvgXml,
    setCompanyLogoUri,
    profileImageFailed,
    setProfileImageFailed,
    monthlySummary: thisMonthSummary,
    calendarSummary,
    holidayLookup,
    departmentMembers,
    pendingLeaves,
    selectedMonth,
    goToPreviousMonth: () => changeMonth(-1),
    goToNextMonth: () => changeMonth(1),
    totalHours,
    checkInTime: formatTime(sessions[0]?.time_in),
    checkOutTime: formatTime(latestSession?.time_out),
    currentTime,
    handlePunch,
  };
}
