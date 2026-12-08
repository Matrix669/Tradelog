export function Logo() {
  return (
    <div className="flex items-center justify-start gap-2">
      <svg
        width="26"
        height="26"
        viewBox="0 0 26 26"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="26" height="26" rx="8" className="fill-brand" />
        <rect
          x="7"
          y="9"
          width="2.5"
          height="10"
          rx="1.25"
          className="fill-on-brand"
        />
        <rect
          x="12"
          y="6"
          width="2.5"
          height="14"
          rx="1.25"
          className="fill-on-brand"
        />
        <rect
          x="17"
          y="11"
          width="2.5"
          height="7"
          rx="1.25"
          className="fill-on-brand"
        />
      </svg>
      <span>Tradelog</span>
    </div>
  )
}
