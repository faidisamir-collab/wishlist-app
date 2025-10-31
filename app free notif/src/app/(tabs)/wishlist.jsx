import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
  RefreshControl,
  TextInput,
  Alert,
} from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useState, useEffect, useCallback } from "react";
import {
  Heart,
  Plus,
  ExternalLink,
  Trash2,
  RefreshCw,
  ArrowUpDown,
  Check,
} from "lucide-react-native";
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from "@expo-google-fonts/inter";

export default function WishlistScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [wishlistApps, setWishlistApps] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newAppUrl, setNewAppUrl] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [sortBy, setSortBy] = useState("newest");
  const [showSortMenu, setShowSortMenu] = useState(false);

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  const sortOptions = [
    { id: "newest", label: "Newest First" },
    { id: "oldest", label: "Oldest First" },
    { id: "name-az", label: "Name A-Z" },
    { id: "name-za", label: "Name Z-A" },
    { id: "price-free", label: "Free First" },
    { id: "price-low", label: "Price Low to High" },
    { id: "price-high", label: "Price High to Low" },
  ];

  const getSortedApps = useCallback(() => {
    const apps = [...wishlistApps];

    switch (sortBy) {
      case "newest":
        return apps.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at),
        );
      case "oldest":
        return apps.sort(
          (a, b) => new Date(a.created_at) - new Date(b.created_at),
        );
      case "name-az":
        return apps.sort((a, b) => a.name.localeCompare(b.name));
      case "name-za":
        return apps.sort((a, b) => b.name.localeCompare(a.name));
      case "price-free":
        return apps.sort((a, b) => {
          if (a.price === "Free" && b.price !== "Free") return -1;
          if (a.price !== "Free" && b.price === "Free") return 1;
          return 0;
        });
      case "price-low":
        return apps.sort((a, b) => {
          const priceA =
            a.price === "Free" ? 0 : parseFloat(a.price.replace("$", "")) || 0;
          const priceB =
            b.price === "Free" ? 0 : parseFloat(b.price.replace("$", "")) || 0;
          return priceA - priceB;
        });
      case "price-high":
        return apps.sort((a, b) => {
          const priceA =
            a.price === "Free" ? 0 : parseFloat(a.price.replace("$", "")) || 0;
          const priceB =
            b.price === "Free" ? 0 : parseFloat(b.price.replace("$", "")) || 0;
          return priceB - priceA;
        });
      default:
        return apps;
    }
  }, [wishlistApps, sortBy]);

  const loadWishlist = useCallback(async () => {
    try {
      const response = await fetch("/api/wishlist");
      if (response.ok) {
        const data = await response.json();
        setWishlistApps(data.apps || []);
      }
    } catch (error) {
      console.error("Failed to load wishlist:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadWishlist();
    setRefreshing(false);
  }, [loadWishlist]);

  const addApp = useCallback(async () => {
    if (!newAppUrl.trim()) {
      Alert.alert("Error", "Please enter a Google Play Store URL");
      return;
    }

    try {
      const response = await fetch("/api/wishlist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: newAppUrl.trim() }),
      });

      if (response.ok) {
        setNewAppUrl("");
        setShowAddForm(false);
        await loadWishlist();
      } else {
        const error = await response.json();
        Alert.alert("Error", error.message || "Failed to add app");
      }
    } catch (error) {
      console.error("Failed to add app:", error);
      Alert.alert("Error", "Failed to add app to wishlist");
    }
  }, [newAppUrl, loadWishlist]);

  const removeApp = useCallback(
    async (appId) => {
      try {
        const response = await fetch(`/api/wishlist/${appId}`, {
          method: "DELETE",
        });

        if (response.ok) {
          await loadWishlist();
        }
      } catch (error) {
        console.error("Failed to remove app:", error);
      }
    },
    [loadWishlist],
  );

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  if (!fontsLoaded) {
    return null;
  }

  const renderAppCard = (app) => (
    <View
      key={app.id}
      style={{
        backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        flexDirection: "row",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: isDark ? 0.3 : 0.1,
        shadowRadius: 4,
        elevation: 2,
      }}
    >
      <Image
        source={{ uri: app.icon }}
        style={{
          width: 60,
          height: 60,
          borderRadius: 12,
          marginRight: 16,
        }}
        contentFit="cover"
      />

      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 16,
            fontFamily: "Inter_600SemiBold",
            color: isDark ? "#FFFFFF" : "#000000",
            marginBottom: 4,
          }}
          numberOfLines={2}
        >
          {app.name}
        </Text>

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 4,
          }}
        >
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_500Medium",
              color: app.price === "Free" ? "#22C55E" : "#F59E0B",
              marginRight: 8,
            }}
          >
            {app.price}
          </Text>
          {app.original_price && app.original_price !== app.price && (
            <Text
              style={{
                fontSize: 12,
                fontFamily: "Inter_400Regular",
                color: isDark ? "#9CA3AF" : "#6B7280",
                textDecorationLine: "line-through",
              }}
            >
              {app.original_price}
            </Text>
          )}
        </View>

        <Text
          style={{
            fontSize: 12,
            fontFamily: "Inter_400Regular",
            color: isDark ? "#9CA3AF" : "#6B7280",
          }}
        >
          Last checked: {new Date(app.last_checked).toLocaleDateString()}
        </Text>
      </View>

      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <TouchableOpacity
          onPress={() => {
            // Open in Play Store
          }}
          style={{
            padding: 8,
            marginRight: 8,
          }}
        >
          <ExternalLink size={20} color={isDark ? "#9CA3AF" : "#6B7280"} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => removeApp(app.id)}
          style={{
            padding: 8,
          }}
        >
          <Trash2 size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: isDark ? "#121212" : "#FFFFFF" }}>
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 20,
          paddingBottom: 16,
          backgroundColor: isDark ? "#121212" : "#FFFFFF",
          borderBottomWidth: 1,
          borderBottomColor: isDark ? "#333333" : "#F0F0F0",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text
            style={{
              fontSize: 28,
              fontFamily: "Inter_600SemiBold",
              color: isDark ? "#FFFFFF" : "#000000",
            }}
          >
            Wishlist
          </Text>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
            {/* Sort Button */}
            {wishlistApps.length > 0 && (
              <TouchableOpacity
                onPress={() => setShowSortMenu(!showSortMenu)}
                style={{
                  backgroundColor: isDark ? "#1E1E1E" : "#F3F4F6",
                  borderRadius: 20,
                  width: 40,
                  height: 40,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <ArrowUpDown size={20} color={isDark ? "#FFFFFF" : "#000000"} />
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={() => setShowAddForm(!showAddForm)}
              style={{
                backgroundColor: "#00B86C",
                borderRadius: 20,
                width: 40,
                height: 40,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <Plus size={20} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Sort Menu */}
        {showSortMenu && (
          <View
            style={{
              backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
              borderRadius: 12,
              marginTop: 12,
              padding: 8,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: isDark ? 0.3 : 0.1,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            {sortOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                onPress={() => {
                  setSortBy(option.id);
                  setShowSortMenu(false);
                }}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingVertical: 12,
                  paddingHorizontal: 12,
                  borderRadius: 8,
                  backgroundColor:
                    sortBy === option.id
                      ? isDark
                        ? "#00B86C20"
                        : "#00B86C10"
                      : "transparent",
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontFamily: "Inter_500Medium",
                    color:
                      sortBy === option.id
                        ? "#00B86C"
                        : isDark
                          ? "#FFFFFF"
                          : "#000000",
                  }}
                >
                  {option.label}
                </Text>

                {sortBy === option.id && <Check size={16} color="#00B86C" />}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Add App Form */}
      {showAddForm && (
        <View
          style={{
            backgroundColor: isDark ? "#1E1E1E" : "#F8F9FA",
            padding: 20,
            borderBottomWidth: 1,
            borderBottomColor: isDark ? "#333333" : "#F0F0F0",
          }}
        >
          <Text
            style={{
              fontSize: 16,
              fontFamily: "Inter_600SemiBold",
              color: isDark ? "#FFFFFF" : "#000000",
              marginBottom: 12,
            }}
          >
            Add App to Wishlist
          </Text>

          <TextInput
            value={newAppUrl}
            onChangeText={setNewAppUrl}
            placeholder="Paste Google Play Store URL(s) here... (one per line for multiple apps)"
            placeholderTextColor={isDark ? "#9CA3AF" : "#6B7280"}
            style={{
              backgroundColor: isDark ? "#121212" : "#FFFFFF",
              borderWidth: 1,
              borderColor: isDark ? "#333333" : "#E5E7EB",
              borderRadius: 8,
              padding: 12,
              fontSize: 14,
              fontFamily: "Inter_400Regular",
              color: isDark ? "#FFFFFF" : "#000000",
              marginBottom: 12,
              minHeight: 80,
            }}
            multiline
            textAlignVertical="top"
          />

          <View style={{ flexDirection: "row", gap: 12 }}>
            <TouchableOpacity
              onPress={addApp}
              style={{
                backgroundColor: "#00B86C",
                borderRadius: 8,
                paddingVertical: 12,
                paddingHorizontal: 20,
                flex: 1,
              }}
            >
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 14,
                  fontFamily: "Inter_600SemiBold",
                  textAlign: "center",
                }}
              >
                Add App
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                setShowAddForm(false);
                setNewAppUrl("");
              }}
              style={{
                backgroundColor: isDark ? "#333333" : "#E5E7EB",
                borderRadius: 8,
                paddingVertical: 12,
                paddingHorizontal: 20,
              }}
            >
              <Text
                style={{
                  color: isDark ? "#FFFFFF" : "#000000",
                  fontSize: 14,
                  fontFamily: "Inter_600SemiBold",
                  textAlign: "center",
                }}
              >
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Content */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 20,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={isDark ? "#FFFFFF" : "#000000"}
          />
        }
      >
        {loading ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingVertical: 60,
            }}
          >
            <RefreshCw size={32} color={isDark ? "#6B7280" : "#9CA3AF"} />
            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_400Regular",
                color: isDark ? "#9CA3AF" : "#6B7280",
                marginTop: 16,
              }}
            >
              Loading wishlist...
            </Text>
          </View>
        ) : wishlistApps.length === 0 ? (
          /* Empty State */
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingVertical: 60,
            }}
          >
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 40,
                backgroundColor: isDark ? "#2D1B1B" : "#FEF2F2",
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <Heart size={32} color="#F87171" />
            </View>

            <Text
              style={{
                fontSize: 20,
                fontFamily: "Inter_600SemiBold",
                color: isDark ? "#FFFFFF" : "#000000",
                marginBottom: 8,
                textAlign: "center",
              }}
            >
              No Apps in Wishlist
            </Text>

            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_400Regular",
                color: isDark ? "#9CA3AF" : "#6B7280",
                textAlign: "center",
                lineHeight: 24,
                paddingHorizontal: 40,
                marginBottom: 24,
              }}
            >
              Add apps from Google Play Store to track when they become free
            </Text>

            <TouchableOpacity
              onPress={() => setShowAddForm(true)}
              style={{
                backgroundColor: "#00B86C",
                borderRadius: 8,
                paddingVertical: 12,
                paddingHorizontal: 24,
              }}
            >
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: 14,
                  fontFamily: "Inter_600SemiBold",
                }}
              >
                Add Your First App
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          /* App List */
          <View style={{ paddingTop: 20 }}>
            {getSortedApps().map(renderAppCard)}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
