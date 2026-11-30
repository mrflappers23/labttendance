import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "../theme";
import ScheduleScreen from "./ScheduleScreen";
import SubjectsScreen from "./SubjectsScreen";
import AttendanceScreen from "./AttendanceScreen";
import TeacherAccount from "./TeacherAccount";

const Tab = createBottomTabNavigator();

const ICONS = {
  Schedule: "calendar-outline",
  Subjects: "book-outline",
  Attendance: "checkmark-done-outline",
  Account: "person-circle-outline",
};

export default function TeacherTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => <Ionicons name={ICONS[route.name]} size={size} color={color} />,
        tabBarActiveTintColor: colors.brand,
        tabBarInactiveTintColor: colors.faint,
        headerTitleStyle: { fontWeight: "700", color: colors.text },
      })}
    >
      <Tab.Screen name="Schedule" component={ScheduleScreen} options={{ title: "Lab Schedule" }} />
      <Tab.Screen name="Subjects" component={SubjectsScreen} options={{ title: "Subjects & Sections" }} />
      <Tab.Screen name="Attendance" component={AttendanceScreen} options={{ title: "Student Attendance" }} />
      <Tab.Screen name="Account" component={TeacherAccount} options={{ title: "Profile" }} />
    </Tab.Navigator>
  );
}