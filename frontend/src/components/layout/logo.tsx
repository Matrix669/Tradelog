import { NavLink } from "react-router"

export function Logo() {
  return (
    <NavLink to={"/"}>
      <svg
        width="26"
        height="26"
        viewBox="0 0 26 26"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="26" height="26" rx="8" fill="#6A4C93" />
        <rect x="7" y="9" width="2.5" height="10" rx="1.25" fill="white" />
        <rect x="12" y="6" width="2.5" height="14" rx="1.25" fill="white" />
        <rect x="17" y="11" width="2.5" height="7" rx="1.25" fill="white" />
      </svg>
      <span>Tradelog</span>
    </NavLink>
  )
}
