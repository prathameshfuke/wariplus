import { Redirect } from 'expo-router';

// Root entry redirect. The (tabs) group has no `index.tsx` of its own
// (each tab is named for its screen — home/flag/tasks/lost-found/profile —
// per the PRD sitemap), so this sends "/" straight to the Home tab.
//
// WS-5 will likely replace this with real auth-redirect logic (send to
// /login when there's no stored session, else here) once login.tsx exists.
export default function Index() {
  return <Redirect href="/(tabs)/home" />;
}
