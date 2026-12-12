import HomePage from "@/components/HomePage";
import { GitHubActivity } from "@/components/github/GitHubActivity";

// Re-render at most every 6 hours so the GitHub calendar stays current
// without fetching on every request.
export const revalidate = 21600;

export default function Page() {
  return <HomePage activity={<GitHubActivity />} />;
}
