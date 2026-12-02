import { redirect } from "next/navigation";

// The main page at "/" is the full live interactive demo when signed out.
// Redirect legacy /demo links straight there so there is only one board to maintain.
export default function DemoRedirectPage() {
  redirect("/");
}
