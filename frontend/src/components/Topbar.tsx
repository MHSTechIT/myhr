import UserMenu from './UserMenu'

export default function Topbar() {
  return (
    <header className="app-topbar">
      <div className="topbar-search">
        <i className="bx bx-search" />
        <input type="text" placeholder="Search..." />
      </div>

      <div className="d-flex align-items-center ms-auto gap-3">
        <button className="icon-btn position-relative" aria-label="Notifications">
          <i className="bx bx-bell" />
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '.55rem' }}>
            3
          </span>
        </button>
        <UserMenu />
      </div>
    </header>
  )
}
