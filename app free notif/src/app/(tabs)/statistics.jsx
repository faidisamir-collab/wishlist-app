import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  useColorScheme,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useState, useEffect, useCallback } from "react";
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  Clock, 
  Star,
  Download,
  Calendar,
  Target
} from "lucide-react-native";
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from "@expo-google-fonts/inter";

export default function StatisticsScreen() {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const [stats, setStats] = useState({
    totalApps: 0,
    freeApps: 0,
    paidApps: 0,
    totalSavings: 0,
    avgPrice: 0,
    recentlyFree: 0,
    categories: [],
    priceRanges: []
  });
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  const loadStatistics = useCallback(async () => {
    try {
      const response = await fetch("/api/wishlist");
      if (response.ok) {
        const data = await response.json();
        const apps = data.apps || [];
        
        // Calculate statistics
        const totalApps = apps.length;
        const freeApps = apps.filter(app => app.current_price === 'Free').length;
        const paidApps = totalApps - freeApps;
        
        // Calculate savings (apps that became free)
        const savings = apps
          .filter(app => app.current_price === 'Free' && app.original_price && app.original_price !== 'Free')
          .reduce((total, app) => {
            const price = parseFloat(app.original_price.replace('$', '')) || 0;
            return total + price;
          }, 0);
        
        // Calculate average price of paid apps
        const paidAppPrices = apps
          .filter(app => app.current_price !== 'Free')
          .map(app => parseFloat(app.current_price.replace('$', '')) || 0);
        const avgPrice = paidAppPrices.length > 0 
          ? paidAppPrices.reduce((a, b) => a + b, 0) / paidAppPrices.length 
          : 0;
        
        // Recently became free (last 7 days)
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        const recentlyFree = apps.filter(app => 
          app.current_price === 'Free' && 
          app.original_price && 
          app.original_price !== 'Free' &&
          new Date(app.updated_at) > weekAgo
        ).length;
        
        // Price ranges
        const priceRanges = [
          { range: 'Free', count: freeApps, color: '#22C55E' },
          { range: '$0.99 - $4.99', count: apps.filter(app => {
            const price = parseFloat(app.current_price.replace('$', '')) || 0;
            return price >= 0.99 && price <= 4.99;
          }).length, color: '#3B82F6' },
          { range: '$5.00 - $9.99', count: apps.filter(app => {
            const price = parseFloat(app.current_price.replace('$', '')) || 0;
            return price >= 5.00 && price <= 9.99;
          }).length, color: '#F59E0B' },
          { range: '$10.00+', count: apps.filter(app => {
            const price = parseFloat(app.current_price.replace('$', '')) || 0;
            return price >= 10.00;
          }).length, color: '#EF4444' }
        ];
        
        setStats({
          totalApps,
          freeApps,
          paidApps,
          totalSavings: savings,
          avgPrice,
          recentlyFree,
          priceRanges
        });
      }
    } catch (error) {
      console.error("Failed to load statistics:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadStatistics();
    setRefreshing(false);
  }, [loadStatistics]);

  useEffect(() => {
    loadStatistics();
  }, [loadStatistics]);

  if (!fontsLoaded) {
    return null;
  }

  const StatCard = ({ icon: Icon, title, value, subtitle, color = "#00B86C" }) => (
    <View
      style={{
        backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: isDark ? 0.3 : 0.1,
        shadowRadius: 4,
        elevation: 2,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
        <View
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: color + "20",
            justifyContent: "center",
            alignItems: "center",
            marginRight: 12,
          }}
        >
          <Icon size={20} color={color} />
        </View>
        <Text
          style={{
            fontSize: 14,
            fontFamily: "Inter_500Medium",
            color: isDark ? "#9CA3AF" : "#6B7280",
          }}
        >
          {title}
        </Text>
      </View>
      
      <Text
        style={{
          fontSize: 24,
          fontFamily: "Inter_600SemiBold",
          color: isDark ? "#FFFFFF" : "#000000",
          marginBottom: 4,
        }}
      >
        {value}
      </Text>
      
      {subtitle && (
        <Text
          style={{
            fontSize: 12,
            fontFamily: "Inter_400Regular",
            color: isDark ? "#9CA3AF" : "#6B7280",
          }}
        >
          {subtitle}
        </Text>
      )}
    </View>
  );

  const PriceRangeBar = ({ range, count, color, maxCount }) => {
    const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
    
    return (
      <View style={{ marginBottom: 16 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 8 }}>
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_500Medium",
              color: isDark ? "#FFFFFF" : "#000000",
            }}
          >
            {range}
          </Text>
          <Text
            style={{
              fontSize: 14,
              fontFamily: "Inter_600SemiBold",
              color: isDark ? "#FFFFFF" : "#000000",
            }}
          >
            {count}
          </Text>
        </View>
        
        <View
          style={{
            height: 8,
            backgroundColor: isDark ? "#333333" : "#E5E7EB",
            borderRadius: 4,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              height: "100%",
              width: `${percentage}%`,
              backgroundColor: color,
              borderRadius: 4,
            }}
          />
        </View>
      </View>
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
          Statistics
        </Text>
      </View>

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
            <BarChart3 size={32} color={isDark ? "#6B7280" : "#9CA3AF"} />
            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_400Regular",
                color: isDark ? "#9CA3AF" : "#6B7280",
                marginTop: 16,
              }}
            >
              Loading statistics...
            </Text>
          </View>
        ) : stats.totalApps === 0 ? (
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
                backgroundColor: isDark ? "#1A2B3D" : "#F0F9FF",
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 24,
              }}
            >
              <BarChart3 size={32} color="#38BDF8" />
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
              No Data Yet
            </Text>

            <Text
              style={{
                fontSize: 16,
                fontFamily: "Inter_400Regular",
                color: isDark ? "#9CA3AF" : "#6B7280",
                textAlign: "center",
                lineHeight: 24,
                paddingHorizontal: 40,
              }}
            >
              Add apps to your wishlist to see detailed statistics and insights
            </Text>
          </View>
        ) : (
          /* Statistics Content */
          <View style={{ paddingTop: 20 }}>
            {/* Overview Stats */}
            <View style={{ flexDirection: "row", marginBottom: 12 }}>
              <View style={{ flex: 1, marginRight: 6 }}>
                <StatCard
                  icon={Target}
                  title="Total Apps"
                  value={stats.totalApps.toString()}
                  subtitle="In your wishlist"
                  color="#3B82F6"
                />
              </View>
              <View style={{ flex: 1, marginLeft: 6 }}>
                <StatCard
                  icon={Download}
                  title="Free Apps"
                  value={stats.freeApps.toString()}
                  subtitle={`${Math.round((stats.freeApps / stats.totalApps) * 100)}% of total`}
                  color="#22C55E"
                />
              </View>
            </View>

            <View style={{ flexDirection: "row", marginBottom: 12 }}>
              <View style={{ flex: 1, marginRight: 6 }}>
                <StatCard
                  icon={DollarSign}
                  title="Total Savings"
                  value={`$${stats.totalSavings.toFixed(2)}`}
                  subtitle="From free apps"
                  color="#10B981"
                />
              </View>
              <View style={{ flex: 1, marginLeft: 6 }}>
                <StatCard
                  icon={TrendingUp}
                  title="Recently Free"
                  value={stats.recentlyFree.toString()}
                  subtitle="Last 7 days"
                  color="#F59E0B"
                />
              </View>
            </View>

            <StatCard
              icon={Star}
              title="Average Price"
              value={`$${stats.avgPrice.toFixed(2)}`}
              subtitle="Of paid apps in wishlist"
              color="#8B5CF6"
            />

            {/* Price Distribution */}
            <View
              style={{
                backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                borderRadius: 12,
                padding: 16,
                marginTop: 12,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: isDark ? 0.3 : 0.1,
                shadowRadius: 4,
                elevation: 2,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: "#00B86C20",
                    justifyContent: "center",
                    alignItems: "center",
                    marginRight: 12,
                  }}
                >
                  <BarChart3 size={20} color="#00B86C" />
                </View>
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: "Inter_600SemiBold",
                    color: isDark ? "#FFFFFF" : "#000000",
                  }}
                >
                  Price Distribution
                </Text>
              </View>

              {stats.priceRanges.map((range, index) => (
                <PriceRangeBar
                  key={index}
                  range={range.range}
                  count={range.count}
                  color={range.color}
                  maxCount={Math.max(...stats.priceRanges.map(r => r.count))}
                />
              ))}
            </View>

            {/* Quick Insights */}
            <View
              style={{
                backgroundColor: isDark ? "#1E1E1E" : "#FFFFFF",
                borderRadius: 12,
                padding: 16,
                marginTop: 12,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: isDark ? 0.3 : 0.1,
                shadowRadius: 4,
                elevation: 2,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 16 }}>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: "#8B5CF620",
                    justifyContent: "center",
                    alignItems: "center",
                    marginRight: 12,
                  }}
                >
                  <Clock size={20} color="#8B5CF6" />
                </View>
                <Text
                  style={{
                    fontSize: 16,
                    fontFamily: "Inter_600SemiBold",
                    color: isDark ? "#FFFFFF" : "#000000",
                  }}
                >
                  Quick Insights
                </Text>
              </View>

              <View style={{ gap: 12 }}>
                <Text
                  style={{
                    fontSize: 14,
                    fontFamily: "Inter_400Regular",
                    color: isDark ? "#9CA3AF" : "#6B7280",
                    lineHeight: 20,
                  }}
                >
                  • You've saved <Text style={{ color: "#22C55E", fontFamily: "Inter_600SemiBold" }}>${stats.totalSavings.toFixed(2)}</Text> from apps that became free
                </Text>
                
                <Text
                  style={{
                    fontSize: 14,
                    fontFamily: "Inter_400Regular",
                    color: isDark ? "#9CA3AF" : "#6B7280",
                    lineHeight: 20,
                  }}
                >
                  • <Text style={{ color: "#3B82F6", fontFamily: "Inter_600SemiBold" }}>{Math.round((stats.freeApps / stats.totalApps) * 100)}%</Text> of your wishlist is currently free
                </Text>
                
                {stats.recentlyFree > 0 && (
                  <Text
                    style={{
                      fontSize: 14,
                      fontFamily: "Inter_400Regular",
                      color: isDark ? "#9CA3AF" : "#6B7280",
                      lineHeight: 20,
                    }}
                  >
                    • <Text style={{ color: "#F59E0B", fontFamily: "Inter_600SemiBold" }}>{stats.recentlyFree}</Text> app{stats.recentlyFree > 1 ? 's' : ''} became free this week
                  </Text>
                )}
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}