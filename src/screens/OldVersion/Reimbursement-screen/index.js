import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  Modal,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import styles from "./styles";
import BottomNavbar from "../BottomNavbar";
import authAxios from "../../../utils/authAxios";
import SwipeLoader from "../../../components/SwipeLoader";
import Toast from "react-native-toast-message";
import ConfirmationModal from "../../../components/ConfirmationModal";
import useRefreshOnReconnect from "../../../hooks/useRefreshOnReconnect";

const STATUS_COLORS = {
  Approved: "#2ecc71",
  "In Verification": "#FF2304",
  "On Hold": "#ff9800",
  Default: "#ccc",
};

const ReimbursementScreen = ({ navigation, route }) => {
  const { reimbursementId } = route.params;
  const [reimbursement, setReimbursement] = useState(null);
  const [loading, setLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState(null); // For modal preview
  const [confirmDeleteVisible, setConfirmDeleteVisible] = useState(false);

  const fetchReimbursement = async () => {
    setLoading(true);
    try {
      const res = await authAxios.get(
        `/reimbursements/my-reimbursements/${reimbursementId}/`
      );

     
      const data = {
        ...res.data,
        status: res.data.status === "Approve" ? "Approved" : res.data.status,
      };

      setReimbursement(data);
    } catch (err) {
      console.error("Failed to fetch reimbursement:", err);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to fetch reimbursement.",
      });
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const deleteReimbursement = () => {
    setConfirmDeleteVisible(true);
  };

  const confirmDeleteReimbursement = async () => {
    setConfirmDeleteVisible(false);

    try {
      await authAxios.delete(
        `/reimbursements/my-reimbursements/${reimbursementId}/`
      );
      Toast.show({
        type: "success",
        text1: "Deleted",
        text2: "Reimbursement cancelled successfully.",
      });
      navigation.goBack();
    } catch (err) {
      console.error("Failed to delete reimbursement:", err);
      Toast.show({
        type: "error",
        text1: "Error",
        text2: "Failed to cancel reimbursement.",
      });
    }
  };

  useEffect(() => {
    fetchReimbursement();
  }, []);

  useRefreshOnReconnect(fetchReimbursement);

  if (loading || !reimbursement) {
    return (
      <View
        style={[styles.container, { justifyContent: "center", alignItems: "center" }]}
      >
        <SwipeLoader size="large" color="#000" />
      </View>
    );
  }

  const statusColor = STATUS_COLORS[reimbursement.status] || STATUS_COLORS.Default;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        
        <Text style={styles.headerTitle}>Reimbursement</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.card}>
          {/* Expense Category + Status */}
          <View style={styles.rowBetween}>
            <View>
              <Text style={styles.label}>Expense Category</Text>
              <Text style={styles.expenseText}>{reimbursement.expense_category}</Text>
            </View>
            <View style={[styles.statusBadge, { borderColor: statusColor }]}>
              <Text style={[styles.statusText, { color: statusColor }]}>
                {reimbursement.status}
              </Text>
            </View>
          </View>

          {/* Date */}
          <View style={styles.section}>
            <Text style={styles.label}>Date</Text>
            <Text style={styles.value}>{reimbursement.date}</Text>
          </View>

          {/* Note */}
          <View style={styles.section}>
            <Text style={styles.label}>Note</Text>
            <Text style={styles.noteText}>{reimbursement.note}</Text>
          </View>

          {/* Amount */}
          <View style={styles.section}>
            <Text style={styles.label}>Amount </Text>
            <Text style={styles.value}> {reimbursement.amount}</Text>
          </View>

          {/* Bills */}
          {reimbursement.images && reimbursement.images.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.label}>Bills</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {reimbursement.images.map((bill, index) => (
                  <TouchableOpacity key={index} onPress={() => setPreviewImage(bill.image)}>
                    <Image source={{ uri: bill.image }} style={styles.billImage} />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Cancel Button - Only if On Hold */}
          {reimbursement.status === "On Hold" && (
            <TouchableOpacity
              style={styles.cancelButton}
              activeOpacity={0.8}
              onPress={deleteReimbursement}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>

      {/* Full-Screen Image Modal */}
      <Modal visible={!!previewImage} transparent={true}>
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.9)",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <TouchableOpacity
            style={{ position: "absolute", top: 40, right: 20 }}
            onPress={() => setPreviewImage(null)}
          >
            <Ionicons name="close" size={30} color="#fff" />
          </TouchableOpacity>
          <Image
            source={{ uri: previewImage }}
            style={{ width: "90%", height: "70%", resizeMode: "contain" }}
          />
        </View>
      </Modal>

      <ConfirmationModal
        visible={confirmDeleteVisible}
        title="Confirm Delete"
        message="Are you sure you want to cancel this reimbursement?"
        confirmText="Yes"
        cancelText="No"
        onConfirm={confirmDeleteReimbursement}
        onCancel={() => setConfirmDeleteVisible(false)}
      />

      {/* Bottom Navbar */}
      {/* <View style={styles.bottomNavbarContainer}>
        <BottomNavbar navigation={navigation} route={route} />
      </View> */}
    </View>
  );
};

export default ReimbursementScreen;
