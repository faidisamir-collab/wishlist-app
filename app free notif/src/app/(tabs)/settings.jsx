import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  useColorScheme,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useState, useEffect, useCallback } from "react";
import {
  Settings,
  Bell,
  Clock,
  RefreshCw,
  Moon,
  Sun,
  Info,
  HelpCircle,
  ChevronRight,
} from "lucide-react-native";
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from "@expo-google-fonts/inter";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [settings, setSettings] = useState({
    notifications: true,
    checkInterval: 4, // hours
    quietHours: false,
    quietStart: "22:00",
    quietEnd: "08:00",
  });
  const [loading, setLoading] = useState(true);

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  const loadSettings = useCallback(async () => {
    try {
      const response = await fetch("/api/settings");
      if (response.ok) {
        const data = await response.json();
        setSettings(prev => ({ ...prev, ...data.settings }));
      }
    } catch (error) {
      console.error("Failed to load settings:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const updateSetting = useCallback(async (key, value) => {
    try {
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ [key]: value }),
      });

      if (response.ok) {
        setSettings(prev => ({ ...prev, [key]: value }));
      }
    } catch (error) {
      console.error("Failed to update setting:", error);
    }
  }, []);

  const triggerManualCheck = useCallback(async () => {
    try {
      const response = await fetch("/api/check-prices", {
        method: "POST",
      });

      if (response.ok) {
        Alert.alert("Success", "Price check started! You'll get notified if any apps are now free.");
      } else {
        Alert.alert("Error", "Failed to start price check");
      }
    } catch (error) {
      console.error("Failed to trigger price check:", error);
      Alert.alert("Error", "Failed to start price check");
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  if (!fontsLoaded) {
    return null;
  }

  const renderSettingRow = ({ icon: Icon, title, description, onPress, rightElement }) => (
    <TouchableOpacity
      onPress={onPress}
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
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: isDark ? "#333333" : "#F8F9FA",
          justifyContent: "center",
          alignItems: "center",
          marginRight: 16,
        }}
      >
        <Icon size={20} color={isDark ? "#FFFFFF" : "#000000"} />
      </View>
      
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontSize: 16,
            fontFamily: "Inter_600SemiBold",
            color: isDark ? "#FFFFFF" : "#000000",
            marginBottom: description ? 4 : 0,
          }}
        >
          {title}
        </Text>
        {description && (
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_400Regular",
              color: isDark ? "#9CA3AF" : "#6B7280",
              lineHeight: 20,
            }}
          >
            {description}
          </Text>
        )}
      </View>
      
      {rightElement}
    </TouchableOpacity>
  );

  const checkIntervalOptions = [
    { label: "Every 2 hours", value: 2 },
    { label: "Every 4 hours", value: 4 },
    { label: "Every 6 hours", value: 6 },
    { label: "Every 12 hours", value: 12 },
    { label: "Once daily", value: 24 },
  ];

  const showCheckIntervalPicker = () => {
    Alert.alert(
      "Check Interval",
      "How often should we check for price changes?",
      checkIntervalOptions.map(option => ({
        text: option.label,
        onPress: () => updateSetting("checkInterval", option.value),
      }))
    );
  };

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
        <Text
          style={{
            fontSize: 28,
            fontFamily: "Inter_600SemiBold",
            color: isDark ? "#FFFFFF" : "#000000",
          }}
        >
          Settings
        </Text>
      </View>

      {/* Content */}
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: insets.bottom + 20,
          paddingTop: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Notifications Section */}
        <Text
          style={{
            fontSize: 18,
            fontFamily: "Inter_600SemiBold",
            color: isDark ? "#FFFFFF" : "#000000",
            marginBottom: 16,
          }}
        >
          Notifications
        </Text>

        {renderSettingRow({
          icon: Bell,
          title: "Push Notifications",
          description: "Get notified when apps become free",
          rightElement: (
            <Switch
              value={settings.notifications}
              onValueChange={(value) => updateSetting("notifications", value)}
              trackColor={{ false: isDark ? "#333333" : "#E5E7EB", true: "#00B86C" }}
              thumbColor={settings.notifications ? "#FFFFFF" : (isDark ? "#9CA3AF" : "#F9FAFB")}
            />
          ),
        })}

        {renderSettingRow({
          icon: Clock,
          title: "Check Interval",
          description: `Currently checking every ${settings.checkInterval} ${settings.checkInterval === 1 ? 'hour' : 'hours'}`,
          onPress: showCheckIntervalPicker,
          rightElement: <ChevronRight size={20} color={isDark ? "#9CA3AF" : "#6B7280"} />,
        })}

        {renderSettingRow({
          icon: Moon,
          title: "Quiet Hours",
          description: settings.quietHours ? `${settings.quietStart} - ${settings.quietEnd}` : "Notifications allowed anytime",
          rightElement: (
            <Switch
              value={settings.quietHours}
              onValueChange={(value) => updateSetting("quietHours", value)}
              trackColor={{ false: isDark ? "#333333" : "#E5E7EB", true: "#00B86C" }}
              thumbColor={settings.quietHours ? "#FFFFFF" : (isDark ? "#9CA3AF" : "#F9FAFB")}
            />
          ),
        })}

        {/* Price Checking Section */}
        <Text
          style={{
            fontSize: 18,
            fontFamily: "Inter_600SemiBold",
            color: isDark ? "#FFFFFF" : "#000000",
            marginBottom: 16,
            marginTop: 32,
          }}
        >
          Price Checking
        </Text>

        {renderSettingRow({
          icon: RefreshCw,
          title: "Manual Check",
          description: "Check prices for all wishlist apps now",
          onPress: triggerManualCheck,
          rightElement: <ChevronRight size={20} color={isDark ? "#9CA3AF" : "#6B7280"} />,
        })}

        {/* About Section */}
        <Text
          style={{
            fontSize: 18,
            fontFamily: "Inter_600SemiBold",
            color: isDark ? "#FFFFFF" : "#000000",
            marginBottom: 16,
            marginTop: 32,
          }}
        >
          About
        </Text>

        {renderSettingRow({
          icon: Info,
          title: "App Version",
          description: "v1.0.0",
          rightElement: <ChevronRight size={20} color={isDark ? "#9CA3AF" : "#6B7280"} />,
        })}

        {renderSettingRow({
          icon: HelpCircle,
          title: "Help & Support",
          description: "Get help using the app",
          onPress: () => Alert.alert("Help", "For support, please contact us at support@example.com"),
          rightElement: <ChevronRight size={20} color={isDark ? "#9CA3AF" : "#6B7280"} />,
        })}

        {/* Footer */}
        <View style={{ marginTop: 40, alignItems: "center" }}>
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_400Regular",
              color: isDark ? "#9CA3AF" : "#6B7280",
              textAlign: "center",
              lineHeight: 20,
            }}
          >
            Google Play Wishlist Tracker{"\n"}
            Never miss a free app again!
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}