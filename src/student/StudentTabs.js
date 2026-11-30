import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme";
import StudentSubjects from "./StudentSubjects";
import StudentSchedule from "./StudentSchedule";
import ScanScreen from "./ScanScreen";
import StudentProfile from "./StudentProfile";

const Tab = createBottomTabNavigator();

const ICONS = {
  Subjects: "book-outline",
  Schedule: "calendar-outline",
  Scan: "qr-code-outline",
  Profile: "person-circle-outline",
};

export default function StudentTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => <Ionicons name={ICONS[route.name]} size={size} color={color} />,
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.faint,
        headerTitleStyle: { fontWeight: "700", color: colors.text },
      })}
    >
      <Tab.Screen name="Subjects" component={StudentSubjects} options={{ title: "My Subjects" }} />
      <Tab.Screen name="Schedule" component={StudentSchedule} options={{ title: "My Schedule" }} />
      <Tab.Screen name="Scan" component={ScanScreen} options={{ title: "Scan Lab QR" }} />
      <Tab.Screen name="Profile" component={StudentProfile} options={{ title: "My Profile" }} />
    </Tab.Navigator>
  );
}