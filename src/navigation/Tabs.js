import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme";
import Dashboard from "../screens/Dashboard";
import Students from "../screens/Students";
import LiveAttendance from "../screens/LiveAttendance";
import Records from "../screens/Records";
import More from "../screens/More";

const Tab = createBottomTabNavigator();

const ICONS = {
  Dashboard: "grid-outline",
  Students: "people-outline",
  Live: "pulse-outline",
  Records: "document-text-outline",
  More: "ellipsis-horizontal",
};

export default function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => <Ionicons name={ICONS[route.name]} size={size} color={color} />,
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.faint,
        headerTitleStyle: { fontWeight: "700", color: colors.text },
        sceneStyle: { backgroundColor: colors.bg },
      })}
    >
      <Tab.Screen name="Dashboard" component={Dashboard} />
      <Tab.Screen name="Students" component={Students} options={{ title: "Student Management", tabBarLabel: "Students" }} />
      <Tab.Screen name="Live" component={LiveAttendance} options={{ title: "Live Attendance", tabBarLabel: "Live" }} />
      <Tab.Screen name="Records" component={Records} options={{ title: "Attendance Records" }} />
      <Tab.Screen name="More" component={More} />
    </Tab.Navigator>
  );
}
