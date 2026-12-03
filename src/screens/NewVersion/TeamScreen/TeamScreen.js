import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import ScreenHeader from '../../../components/ScreenHeader/ScreenHeader';
import { fetchTeam } from '../../../redux/features/teamSlice';

const BLUE = '#3250B5';
const BLUE_SOFT = '#E8ECFA';

/*
  Expected shape of state.team.data:
  {
    department_name: 'Engineering',
    team_lead: { id, name, designation, profile_image },
    member_count: 8,
    members: [{ id, name, designation, profile_image }]
  }
*/

const initials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

const Avatar = ({ name, uri, size = 44 }) => {
  const [failed, setFailed] = useState(false);
  const box = { width: size, height: size, borderRadius: size / 2 };

  return uri && !failed ? (
    <Image source={{ uri }} style={box} onError={() => setFailed(true)} />
  ) : (
    <View style={[styles.avatar, box]}>
      <Text style={[styles.avatarText, { fontSize: size * 0.36 }]}>{initials(name)}</Text>
    </View>
  );
};

const Header = ({ team }) => {
  const lead = team.team_lead;
  const count = team.member_count ?? team.members?.length ?? 0;

  return (
    <View>
      <View style={styles.deptCard}>
        <View style={styles.deptTop}>
          <View style={styles.deptIcon}>
            <Ionicons name="people-outline" size={20} color={BLUE} />
          </View>
          <View style={styles.deptInfo}>
            <Text style={styles.deptLabel}>Department</Text>
            <Text style={styles.deptName} numberOfLines={1}>{team.department_name || '-'}</Text>
          </View>
          <View style={styles.countPill}>
            <Text style={styles.countNum}>{count}</Text>
            <Text style={styles.countLabel}>{count === 1 ? 'Member' : 'Members'}</Text>
          </View>
        </View>

        {!!lead && (
          <View style={styles.leadRow}>
            <Avatar name={lead.name} uri={lead.profile_image} size={40} />
            <View style={styles.leadText}>
              <Text style={styles.leadLabel}>Team Lead</Text>
              <Text style={styles.leadName} numberOfLines={1}>{lead.name}</Text>
            </View>
          </View>
        )}
      </View>

      <Text style={styles.sectionTitle}>Team members</Text>
    </View>
  );
};

const Member = ({ item, isLead }) => (
  <View style={styles.member}>
    <Avatar name={item.name} uri={item.profile_image} />
    <View style={styles.memberText}>
      <Text style={styles.memberName} numberOfLines={1}>{item.name}</Text>
      {!!item.designation && (
        <Text style={styles.memberRole} numberOfLines={1}>{item.designation}</Text>
      )}
    </View>
    {isLead && (
      <View style={styles.leadBadge}>
        <Text style={styles.leadBadgeText}>Lead</Text>
      </View>
    )}
  </View>
);

const TeamScreen = () => {
  const dispatch = useDispatch();
  const { data, loading, error } = useSelector((s) => s.team);

  const load = useCallback(() => dispatch(fetchTeam()), [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  const members = data?.members || [];

  return (
    <View style={styles.container}>
      <ScreenHeader title="My Team" />

      {loading && !data ? (
        <ActivityIndicator style={styles.state} size="large" color={BLUE} />
      ) : error && !data ? (
        <View style={styles.state}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={load}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={members}
          keyExtractor={(m, i) => String(m.id ?? i)}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={false} onRefresh={load} colors={[BLUE]} />}
          ListHeaderComponent={data ? <Header team={data} /> : null}
          renderItem={({ item }) => (
            <Member
              item={item}
              isLead={data?.team_lead?.id != null && item.id === data.team_lead.id}
            />
          )}
          ListEmptyComponent={
            <View style={styles.state}>
              <Ionicons name="people-outline" size={36} color="#C9C9CF" />
              <Text style={styles.emptyText}>No team members yet.</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 120 },

  deptCard: { backgroundColor: '#F3F3F4', borderRadius: 14, padding: 14 },
  deptTop: { flexDirection: 'row', alignItems: 'center' },
  deptIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: BLUE_SOFT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deptInfo: { flex: 1, marginLeft: 12 },
  deptLabel: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: '#888' },
  deptName: { fontFamily: 'Poppins_600SemiBold', fontSize: 16, color: '#000' },
  countPill: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  countNum: { fontFamily: 'Poppins_600SemiBold', fontSize: 16, color: BLUE },
  countLabel: { fontFamily: 'Poppins_400Regular', fontSize: 10, color: '#888' },

  leadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E4E4E7',
  },
  leadText: { marginLeft: 10, flex: 1 },
  leadLabel: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: '#888' },
  leadName: { fontFamily: 'Poppins_500Medium', fontSize: 14, color: '#000' },

  sectionTitle: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 14,
    color: '#000',
    marginTop: 20,
    marginBottom: 4,
  },

  member: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEE',
  },
  memberText: { flex: 1, marginLeft: 12 },
  memberName: { fontFamily: 'Poppins_500Medium', fontSize: 14, color: '#000' },
  memberRole: { fontFamily: 'Poppins_400Regular', fontSize: 12, color: '#888' },
  leadBadge: { backgroundColor: BLUE_SOFT, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 },
  leadBadgeText: { fontFamily: 'Poppins_500Medium', fontSize: 11, color: BLUE },

  avatar: { backgroundColor: BLUE_SOFT, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: 'Poppins_500Medium', color: BLUE },

  state: { marginTop: 40, alignItems: 'center' },
  emptyText: { marginTop: 8, fontFamily: 'Poppins_400Regular', fontSize: 13, color: '#888' },
  errorText: { fontFamily: 'Poppins_400Regular', fontSize: 13, color: '#D32F2F', textAlign: 'center' },
  retryBtn: { marginTop: 12, paddingHorizontal: 20, paddingVertical: 8, borderRadius: 8, backgroundColor: BLUE },
  retryText: { fontFamily: 'Poppins_500Medium', fontSize: 13, color: '#fff' },
});

export default TeamScreen;