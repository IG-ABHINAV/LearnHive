import { ACCOUNT_TYPE } from "../../../utils/constants"

// A return path is only a navigation hint. Do not forward external URLs or
// protected rooms belonging to a different account type.
const shared = /^\/dashboard(?:\/(?:my-profile|settings))?\/?$/i
const student = /^\/(?:dashboard\/(?:enrolled-courses|cart)|view-course\/[\w-]+\/section\/[\w-]+\/sub-section\/[\w-]+)\/?$/i
const instructor = /^\/dashboard\/(?:instructor|my-courses|add-course|edit-course\/[\w-]+)\/?$/i

export default function loginDestination(from, accountType) {
  const path = typeof from === "string" ? from.split(/[?#]/, 1)[0] : ""
  if (shared.test(path)) return from
  if (accountType === ACCOUNT_TYPE.STUDENT && student.test(path)) return from
  if (accountType === ACCOUNT_TYPE.INSTRUCTOR && instructor.test(path)) return from
  return "/dashboard/my-profile"
}
