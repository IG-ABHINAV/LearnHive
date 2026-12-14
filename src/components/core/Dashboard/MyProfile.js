import { useSelector } from "react-redux"
import { Link } from "react-router-dom"
import { FiEdit2 } from "react-icons/fi"
import { formattedDate } from "../../../utils/dateFormatter"

export default function MyProfile() {
  const { user } = useSelector(state => state.profile)
  const details = user?.additionalDetails
  const dob = details?.dateOfBirth?.split?.("T")[0]
  const birthDate = dob && !Number.isNaN(Date.parse(dob)) ? formattedDate(dob + "T12:00:00") : null
  const fields = [
    ["First name", user?.firstName], ["Last name", user?.lastName], ["Email", user?.email],
    ["Phone number", details?.contactNumber], ["Gender", details?.gender], ["Date of birth", birthDate],
  ]
  return (
    <>
      <header className="lh-desk-title">
        <h1>My profile</h1>
        <Link className="lh-clay" to="/dashboard/settings"><FiEdit2 size={15} /> Edit profile</Link>
      </header>
      <div className="lh-profile-heading">
        {user?.image && <img src={user.image} alt="" />}
        <div>
          <p className="lh-engraving">{user?.accountType}</p>
          <h2>{[user?.firstName, user?.lastName].filter(Boolean).join(" ")}</h2>
        </div>
      </div>
      <section className="lh-desk-section">
        <h2>About</h2>
        <p>{details?.about || "Edit your profile to introduce yourself."}</p>
      </section>
      <section className="lh-desk-section">
        <h2>Personal details</h2>
        <dl className="lh-profile-fields">
          {fields.map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value || "Not provided"}</dd></div>
          ))}
        </dl>
      </section>
    </>
  )
}
