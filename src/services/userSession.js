// Only the fields the UI uses belong in a cached profile. Server responses
// may also contain a reset token or password hash.
const fields = [
  "_id", "firstName", "lastName", "email", "accountType", "additionalDetails",
  "courses", "image", "courseProgress", "active", "approved",
]

export function cacheProfile(record) {
  if (!record?._id) throw new Error("Missing profile")
  const user = Object.fromEntries(fields.filter(key => key in record).map(key => [key, record[key]]))
  localStorage.setItem("user", JSON.stringify(user))
  return user
}
