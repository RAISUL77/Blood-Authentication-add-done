import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0F172A",
    padding: 16,
  },
  centeredContainer: {
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#E5E7EB",
    fontSize: 16,
    marginTop: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1E293B",
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    height: 48,
    color: "#FFFFFF",
    paddingLeft: 12,
    fontSize: 14,
  },
  searchIcon: {
    marginRight: 8,
  },
  permissionBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#DC2626",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  permissionText: {
    color: "#FFFFFF",
    fontSize: 14,
    flex: 1,
    marginLeft: 8,
  },
  permissionButton: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  permissionButtonText: {
    color: "#DC2626",
    fontWeight: "600",
    fontSize: 14,
  },
  locationStatus: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  locationText: {
    color: "#E5E7EB",
    fontSize: 14,
    marginLeft: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  emptyStateText: {
    color: "#9CA3AF",
    fontSize: 16,
    marginTop: 16,
    textAlign: "center",
  },
  clearSearchButton: {
    marginTop: 12,
    padding: 8,
  },
  clearSearchText: {
    color: "#3B82F6",
    fontSize: 14,
  },
  listContainer: {
    paddingBottom: 24,
  },
  requestCard: {
    backgroundColor: "#1E293B",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  requestName: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
  bloodBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  bloodText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  urgencyText: {
    color: "#F59E0B",
    marginLeft: 8,
    fontSize: 14,
  },
  contactText: {
    color: "#E5E7EB",
    marginLeft: 8,
    fontSize: 14,
  },
  actionButtons: {
    flexDirection: "row",
    marginTop: 16,
  },
  acceptButton: {
    flex: 1,
    backgroundColor: "#DC2626",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginRight: 8,
  },
  directionsButton: {
    flex: 1,
    backgroundColor: "#3B82F6",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
    marginLeft: 8,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  subtitle: {
    color: "#9CA3AF",
    fontSize: 14,
    marginTop: 4,
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  donationsButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3B82F6",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  donationsButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
    marginLeft: 6,
  },
  detailIcon: {
    marginRight: 8,
    color: "#757575", // Darker gray for icons
  },
  detailText: {
    fontSize: 14,
    color: "#E0E0E0", // Light gray for text
  },
});
export default styles;