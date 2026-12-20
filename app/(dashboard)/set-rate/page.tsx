import { redirect } from "next/navigation"

/**
 * Set Rate is now configured per dispenser from the dispenser detail page,
 * so the standalone route redirects to the dispenser list.
 */
export default function SetRatePage() {
  redirect("/dispensers")
}
