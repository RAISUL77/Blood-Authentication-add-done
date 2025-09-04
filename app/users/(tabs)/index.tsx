import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  Animated,
  Easing,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function Home() {
  const router = useRouter();
  const [pressedBtn, setPressedBtn] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  type MaterialIconName = React.ComponentProps<typeof MaterialIcons>["name"];

  const buttons: {
    label: string;
    route: string;
    icon: MaterialIconName;
    color: string;
    pressedColor: string;
  }[] = [
    {
      label: "Request for Blood",
      route: "/screens/Request",
      icon: "opacity",
      color: "#E53E3E",
      pressedColor: "#C53030",
    },
    {
      label: "My Requests",
      route: "/screens/Requests",
      icon: "list",
      color: "#3182CE",
      pressedColor: "#2C5282",
    },
    {
      label: "View Donor List",
      route: "/screens/DonorList",
      icon: "people",
      color: "#38A169",
      pressedColor: "#2F855A",
    },
    // {
    //   label: 'Logout',
    //   route: '/logout',
    //   icon: 'log-out',
    //   color: '#718096',
    //   pressedColor: '#4A5568'
    // },
  ];

  // Animation values
  const pulseAnim = new Animated.Value(1);
  const [isAnimating, setIsAnimating] = useState(false);

  const startPulseAnimation = () => {
    if (isAnimating) return;
    setIsAnimating(true);

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  const onRefresh = () => {
    setRefreshing(true);
    // Simulate refresh completion after 1.5 seconds
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  };

  React.useEffect(() => {
    startPulseAnimation();
  }, []);

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContainer}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor="#FF5252"
          colors={["#FF5252"]}
        />
      }
    >
      <View style={styles.container}>
        <Animated.View
          style={[styles.headerBox, { transform: [{ scale: pulseAnim }] }]}
        >
          <Image
            source={require("@/assets/images/main.gif")}
            style={styles.logo}
            resizeMode="contain"
          />
        </Animated.View>

        <View style={styles.textContainer}>
          <Text style={styles.title}>Welcome to Blood Connect</Text>
          <Text style={styles.subtitle}>
            Find and help blood donors & recipients easily
          </Text>
        </View>

        <View style={styles.buttonContainer}>
          {buttons.map((btn) => (
            <TouchableOpacity
              key={btn.label}
              style={[
                styles.moduleButton,
                { backgroundColor: btn.color },
                pressedBtn === btn.label && {
                  backgroundColor: btn.pressedColor,
                  transform: [{ scale: 0.98 }],
                },
              ]}
              activeOpacity={0.7}
              onPressIn={() => setPressedBtn(btn.label)}
              onPressOut={() => setPressedBtn("")}
              onPress={() => router.push(btn.route as any)}
            >
              <View style={styles.buttonContent}>
                <MaterialIcons
                  name ={btn.icon}
                  size={24}
                  color="#FFF"
                  style={styles.buttonIcon}
                />
                <Text style={styles.moduleButtonText}>{btn.label}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.footer}>
          <Text style={styles.footerText}>24/7 Emergency Support</Text>
          <Text style={styles.footerText}>1000+ Lives Saved This Month</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    backgroundColor: "#0A0F24",
    padding: 24,
    paddingBottom: 40,
    minHeight: "100%",
    justifyContent: "center",
  },
  headerBox: {
    alignItems: "center",
    marginBottom: 20,
    marginTop: 20,
  },
  logo: {
    width: 280,
    height: 280,
    borderRadius: 140,
    borderWidth: 4,
    borderColor: "rgba(255,255,255,0.1)",
  },
  textContainer: {
    alignItems: "center",
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
    marginBottom: 8,
    letterSpacing: 1.1,
    textAlign: "center",
    textShadowColor: "rgba(255, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  subtitle: {
    color: "#A0AEC0",
    fontSize: 16,
    textAlign: "center",
    maxWidth: "80%",
    lineHeight: 24,
  },
  buttonContainer: {
    width: "100%",
    alignItems: "center",
    gap: 20,
    marginBottom: 30,
  },
  moduleButtonPressed: {
    backgroundColor: "rgba(66, 80, 163, 0.8)",
    transform: [{ scale: 0.98 }],
  },
  buttonGlow: {
    position: "absolute",
    width: "100%",
    height: "100%",
    zIndex: 1,
  },

  footer: {
    marginTop: 30,
    alignItems: "center",
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.1)",
  },
  footerText: {
    color: "#A0AEC0",
    fontSize: 14,
    marginBottom: 8,
  },
  moduleButton: {
    width: "100%",
    maxWidth: 300,
    paddingVertical: 18,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    overflow: "hidden",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
  },
  buttonIcon: {
    marginRight: 12,
  },
  moduleButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
});
