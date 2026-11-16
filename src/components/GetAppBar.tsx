import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const DISMISS_MS = 7 * 24 * 60 * 60 * 1000; // "Not now" hides it for a week

/** True when "Not now" was tapped on this browser in the last week. */
export function dismissedRecently(key: string): boolean {
  try {
    const at = Number(localStorage.getItem(key));
    return !!at && Date.now() - at < DISMISS_MS;
  } catch {
    return false;
  }
}

export function rememberDismissed(key: string) {
  try {
    localStorage.setItem(key, String(Date.now()));
  } catch {}
}

/** The dark bar at the top of the web app used by AppStoreBanner (iPhone) and
 * InstallAppBanner (Android). */
export function GetAppBar({
  title,
  detail,
  action,
  onAction,
  onDismiss,
}: {
  title: string;
  detail: string;
  action: string;
  onAction: () => void;
  onDismiss: () => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <View
      className="flex-row items-center gap-3 bg-ink px-4 py-2.5"
      style={{ paddingTop: insets.top + 10 }}
    >
      <View className="flex-1">
        <Text className="text-[15px] font-semibold text-on-ink">{title}</Text>
        <Text className="text-[13px] text-on-ink-muted">{detail}</Text>
      </View>
      <Pressable accessibilityRole="button" onPress={onDismiss} hitSlop={8}>
        <Text className="text-[14px] text-on-ink-muted">Not now</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={onAction}
        className="rounded-full bg-brand px-4 py-2"
      >
        <Text className="text-[14px] font-bold text-white">{action}</Text>
      </Pressable>
    </View>
  );
}
