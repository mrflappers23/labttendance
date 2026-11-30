import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useAuth } from "../auth/AuthContext";
import { colors } from "../theme";
import Tabs from "./Tabs";
import Login from "../screens/Login";
import { LoadingScreen, AccessPending, NoAccess } from "../screens/StatusScreens";
import StudentDetail from "../screens/StudentDetail";
import QrAttendance from "../screens/QrAttendance";
import Reports from "../screens/Reports";
import SettingsScreen from "../screens/SettingsScreen";
import TeacherTabs from "../teacher/TeacherTabs";
import ScheduleForm from "../teacher/ScheduleForm";
import SectionDetail from "../teacher/SectionDetail";
import StudentGate from "../student/StudentGate";

const Stack = createNativeStackNavigator();
const hidden = { headerShown: false };

// Which screens exist depends on the login state, so users can never reach a page they should not see.
export default function RootNavigator() {
  const { user, profile, loading } = useAuth();

  let screens;
  if (loading) {
    screens = <Stack.Screen name="Loading" component={LoadingScreen} options={hidden} />;
  } else if (!user) {
    screens = <Stack.Screen name="Login" component={Login} options={hidden} />;
  } else if (!profile) {
    screens = <Stack.Screen name="AccessPending" component={AccessPending} options={hidden} />;
  } else if (profile.role === "teacher") {
    screens = (
      <>
        <Stack.Screen name="TeacherTabs" component={TeacherTabs} options={hidden} />
        <Stack.Screen name="ScheduleForm" component={ScheduleForm} options={{ title: "Schedule" }} />
        <Stack.Screen name="SectionDetail" component={SectionDetail} options={({ route }) => ({ title: route.params.title })} />
      </>
    );
  } else if (profile.role === "student") {
    screens = <Stack.Screen name="StudentGate" component={StudentGate} options={hidden} />;
  } else if (profile.role !== "admin") {
    screens = <Stack.Screen name="NoAccess" component={NoAccess} options={hidden} />;
  } else {
    screens = (
      <>
        <Stack.Screen name="Tabs" component={Tabs} options={hidden} />
        <Stack.Screen name="StudentDetail" component={StudentDetail} options={{ title: "Student" }} />
        <Stack.Screen name="QrAttendance" component={QrAttendance} options={{ title: "QR Attendance" }} />
        <Stack.Screen name="Reports" component={Reports} options={{ title: "Reports" }} />
        <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: "Profile & Settings" }} />
      </>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerTintColor: colors.brandDark,
        headerTitleStyle: { fontWeight: "700", color: colors.text },
        contentStyle: { backgroundColor: colors.bg },
      }}
    >
      {screens}
    </Stack.Navigator>
  );
}