import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Linking,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useDispatch, useSelector } from 'react-redux';
import ScreenHeader from '../../../components/ScreenHeader/ScreenHeader';
import {
  fetchDocumentSummary,
  clearDocumentsError,
} from '../../../redux/features/documentsSlice';
import useRefreshOnReconnect from '@/src/hooks/useRefreshOnReconnect';

const BLUE = '#3250B5';
const FILE_HOST = 'http://192.168.0.97:8000';
const fixUrl = (url) =>
  String(url).replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/, FILE_HOST);

const asList = (v) => (Array.isArray(v) ? v.filter(Boolean) : v ? [v] : []);

const normalizeDocs = (s) => {
  const d = s || {};
  return {
    name: d.name || '',
    employee_id: d.employee_id ?? '',
    employee_code: d.employee_code || '',
    joining_date: d.joining_date || '',
    contract_number: d.contract_number || '',
    insurance_number: d.insurance_number || '',
    idcardFiles: asList(d.id_card_image_url),
    contractFiles: asList(d.contract_urls),
    workPermitFiles: asList(d.work_permit_urls),
    insuranceFiles: asList(d.insurance_image_url),
    healthcard_number: d.healthcard_number || '',
    aadar_number: d.aadar_number || '',
    iqama_number: d.iqama_number || '',
    passport_number: d.passport_number || '',
    contract_expiry_date: d.contract_expiry_date || '',
    visa_expiry_date: d.visa_expiry_date || '',
  };
};

// show only the last 4 characters
const mask = (v) => {
  const s = String(v);
  return s.length <= 4 ? s : '•'.repeat(s.length - 4) + s.slice(-4);
};

const formatDate = (d) => {
  if (!d) return '';
  const dt = new Date(d);
  if (isNaN(dt)) return String(d);
  return dt.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

// expired / expiring soon / valid
const expiryStatus = (d) => {
  if (!d) return null;
  const days = Math.ceil((new Date(d) - new Date()) / 86400000);
  if (isNaN(days)) return null;
  if (days < 0) return { text: 'Expired', color: '#D32F2F', bg: '#FDECEC' };
  if (days === 0) return { text: 'Expires today', color: '#B26A00', bg: '#FFF3E0' };
  if (days <= 30) return { text: `${days} days left`, color: '#B26A00', bg: '#FFF3E0' };
  return { text: 'Valid', color: '#2E7D32', bg: '#E8F5E9' };
};

const Section = ({ title, children }) => (
  <View style={styles.section}>
    <Text style={styles.sectionTitle}>{title}</Text>
    <View style={styles.sectionCard}>{children}</View>
  </View>
);

const Row = ({ icon, label, last, children }) => (
  <View style={[styles.row, !last && styles.rowDivider]}>
    <View style={styles.iconWrap}>
      <Ionicons name={icon} size={20} color={BLUE} />
    </View>
    <View style={styles.rowText}>
      <Text style={styles.rowLabel}>{label}</Text>
      {children}
    </View>
  </View>
);

// plain read-only value
const InfoRow = ({ icon, label, value, last }) => {
  const empty = value === '' || value === null || value === undefined;
  return (
    <Row icon={icon} label={label} last={last}>
      <Text style={[styles.value, empty && styles.muted]}>{empty ? '-' : value}</Text>
    </Row>
  );
};

// one or more uploaded files: a "View" button per file
const FileRow = ({ icon, label, urls = [], onOpen, last }) => {
  const count = urls.length;
  return (
    <Row icon={icon} label={label} last={last}>
      <View style={styles.valueRow}>
        <Text style={[styles.value, !count && styles.muted]}>
          {count ? (count === 1 ? 'Uploaded' : `${count} files`) : 'Not uploaded'}
        </Text>
        <View style={styles.btnGroup}>
          {urls.map((u, i) => (
            <TouchableOpacity key={`${u}-${i}`} style={styles.viewBtn} onPress={() => onOpen(u)}>
              <Text style={styles.viewBtnText}>{count === 1 ? 'View' : `View ${i + 1}`}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Row>
  );
};

// number: masked by default, eye icon to reveal
const NumberRow = ({ icon, label, value, shown, onToggle, last }) => (
  <Row icon={icon} label={label} last={last}>
    <View style={styles.valueRow}>
      <Text style={[styles.value, !value && styles.muted]}>
        {value ? (shown ? value : mask(value)) : '-'}
      </Text>
      {!!value && (
        <TouchableOpacity onPress={onToggle} hitSlop={10}>
          <Ionicons name={shown ? 'eye-off-outline' : 'eye-outline'} size={20} color="#777" />
        </TouchableOpacity>
      )}
    </View>
  </Row>
);

/*
  Props (all optional):
    country -> company country code. If not given (prop or route.params.country)
               it is guessed from the data: Iqama / visa fields present and no
               Aadhar -> non-India, otherwise India.
*/
const DocumentsScreenFinal = ({ route, country: countryProp }) => {
  const dispatch = useDispatch();
  const { summary, summaryLoading: loading, summaryError: error } = useSelector(
    (s) => s.documents || {}
  );

  const docs = useMemo(() => normalizeDocs(summary), [summary]);

  const guessedCountry =
    !docs.aadar_number && (docs.iqama_number || docs.visa_expiry_date) ? 'OTHER' : 'IN';
  const country = countryProp || route?.params?.country || guessedCountry;
  const isIndia = country === 'IN';

  const [revealed, setRevealed] = useState({});
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(() => dispatch(fetchDocumentSummary()), [dispatch]);

  useEffect(() => {
    load();
  }, [load]);

  useRefreshOnReconnect(load);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const retry = () => {
    dispatch(clearDocumentsError());
    load();
  };

  const toggle = (key) => setRevealed((r) => ({ ...r, [key]: !r[key] }));

  const openFile = async (url) => {
    try {
      await Linking.openURL(fixUrl(url));
    } catch (e) {
      Toast.show({ type: 'error', text1: 'Could not open the document' });
    }
  };

  // the API fills healthcard_number from insurance_number, so avoid showing it twice
  const showHealthCard =
    !!docs.healthcard_number && docs.healthcard_number !== docs.insurance_number;

  const expiryValue = isIndia ? docs.contract_expiry_date : docs.visa_expiry_date;
  const status = expiryStatus(expiryValue);

  let body;

  if (error && !summary) {
    body = (
      <View style={styles.center}>
        <Text style={[styles.stateText, styles.errorText]}>{error}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={retry}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  } else if (!summary) {
    // first load (also covers the moment before the request starts)
    body = (
      <View style={styles.center}>
        {loading || !error ? <ActivityIndicator size="large" color={BLUE} /> : null}
      </View>
    );
  } else {
    body = (
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[BLUE]} />
        }
      >
        <Section title="Employee">
          <InfoRow icon="person-outline" label="Name" value={docs.name} />
          {/* <InfoRow icon="pricetag-outline" label="Employee ID" value={docs.employee_id} /> */}
          <InfoRow icon="barcode-outline" label="Employee Code" value={docs.employee_code} />
          <InfoRow
            icon="calendar-outline"
            label="Joining Date"
            value={formatDate(docs.joining_date)}
            last
          />
        </Section>

        <Section title="Files">
          <FileRow
            icon="id-card-outline"
            label="ID Card"
            urls={docs.idcardFiles}
            onOpen={openFile}
          />
          {/* <FileRow
            icon="document-text-outline"
            label="Employee Contract"
            urls={docs.contractFiles}
            onOpen={openFile}
          /> */}
          <FileRow
            icon="briefcase-outline"
            label="Work Permit"
            urls={docs.workPermitFiles}
            onOpen={openFile}
            last
          />
        </Section>

        <Section title="Identity">
          {isIndia ? (
            <NumberRow
              icon="finger-print-outline"
              label="Aadhar Number"
              value={docs.aadar_number}
              shown={!!revealed.aadhar}
              onToggle={() => toggle('aadhar')}
              last
            />
          ) : (
            <>
              <NumberRow
                icon="finger-print-outline"
                label="Iqama / National ID"
                value={docs.iqama_number}
                shown={!!revealed.iqama}
                onToggle={() => toggle('iqama')}
              />
              <NumberRow
                icon="airplane-outline"
                label="Passport Number"
                value={docs.passport_number}
                shown={!!revealed.passport}
                onToggle={() => toggle('passport')}
                last
              />
            </>
          )}
        </Section>

        <Section title="Insurance">
          <FileRow
            icon="medkit-outline"
            label="Insurance Document"
            urls={docs.insuranceFiles}
            onOpen={openFile}
          />
          <NumberRow
            icon="shield-checkmark-outline"
            label="Insurance Number"
            value={docs.insurance_number}
            shown={!!revealed.insurance}
            onToggle={() => toggle('insurance')}
            last={!showHealthCard}
          />
          {showHealthCard && (
            <NumberRow
              icon="card-outline"
              label="Health Card Number"
              value={docs.healthcard_number}
              shown={!!revealed.health}
              onToggle={() => toggle('health')}
              last
            />
          )}
        </Section>

        <Section title={isIndia ? 'Contract' : 'Contract & Visa'}>
          <InfoRow icon="reader-outline" label="Contract Number" value={docs.contract_number} />
          <Row
            icon="calendar-outline"
            label={isIndia ? 'Contract Expiry Date' : 'Visa Expiry Date'}
            last
          >
            <View style={styles.valueRow}>
              <Text style={[styles.value, !expiryValue && styles.muted]}>
                {formatDate(expiryValue) || '-'}
              </Text>
              {!!status && (
                <View style={[styles.chip, { backgroundColor: status.bg }]}>
                  <Text style={[styles.chipText, { color: status.color }]}>{status.text}</Text>
                </View>
              )}
            </View>
          </Row>
        </Section>
      </ScrollView>
    );
  }

  return (
    <View style={styles.container}>
      <ScreenHeader title="Documents" />
      {body}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 60 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  stateText: { fontFamily: 'Poppins_400Regular', fontSize: 13, color: '#888', textAlign: 'center' },
  errorText: { color: '#D32F2F' },
  retryBtn: {
    marginTop: 12,
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: BLUE,
  },
  retryText: { fontFamily: 'Poppins_500Medium', fontSize: 13, color: '#fff' },

  section: { marginTop: 18 },
  sectionTitle: {
    fontFamily: 'Poppins_500Medium',
    fontSize: 13,
    color: '#777',
    marginBottom: 8,
    marginLeft: 2,
  },
  sectionCard: {
    backgroundColor: '#F3F3F4',
    borderRadius: 12,
    paddingHorizontal: 14,
  },

  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#D9D9DD' },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rowText: { flex: 1 },
  rowLabel: { fontFamily: 'Poppins_400Regular', fontSize: 11, color: '#888' },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 1,
  },
  value: { fontFamily: 'Poppins_500Medium', fontSize: 14, color: '#000' },
  muted: { color: '#AAA', fontFamily: 'Poppins_400Regular' },

  btnGroup: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    marginLeft: 8,
    gap: 6,
  },
  viewBtn: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 14,
    backgroundColor: BLUE,
  },
  viewBtnText: { fontFamily: 'Poppins_500Medium', fontSize: 12, color: '#fff' },

  chip: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  chipText: { fontFamily: 'Poppins_500Medium', fontSize: 11 },
});

export default DocumentsScreenFinal;