import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { MENU, MenuGroup } from '../data/menu'
import { useAuth } from '../auth/AuthContext'
import Logo from './Logo'

const PORTAL_URL = import.meta.env.VITE_PORTAL_URL || 'http://localhost:5173'

function GroupItem({ group, collapsed, onExpand }: { group: MenuGroup; collapsed: boolean; onExpand: () => void }) {
  const location = useLocation()
  const hasActiveChild = !!group.children?.some((c) => location.pathname === c.path)
  const [open, setOpen] = useState(hasActiveChild)

  if (group.path && !group.children) {
    return (
      <NavLink
        to={group.path}
        title={group.label}
        className={({ isActive }) => 'menu-link' + (isActive ? ' active' : '')}
      >
        <i className={`bx ${group.icon}`} />
        <span>{group.label}</span>
      </NavLink>
    )
  }

  const handleClick = () => {
    if (collapsed) {
      onExpand() // expand the rail first, then open this group
      setOpen(true)
    } else {
      setOpen((o) => !o)
    }
  }

  return (
    <>
      <div
        className={'menu-link' + (open ? ' open' : '') + (hasActiveChild ? ' active' : '')}
        title={group.label}
        onClick={handleClick}
      >
        <i className={`bx ${group.icon}`} />
        <span>{group.label}</span>
        <i className="bx bx-chevron-right caret" />
      </div>
      {open && !collapsed && (
        <ul className="submenu">
          {group.children!.map((c) => (
            <li key={c.path}>
              <NavLink to={c.path} className={({ isActive }) => 'menu-link' + (isActive ? ' active' : '')}>
                <span>{c.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const { user } = useAuth()
  const isAdmin = !!user?.groups?.includes('admin')
  // Drop admin-only groups, filter admin-only leaves, then drop groups left empty.
  const menu = MENU
    .filter((g) => !g.adminOnly || isAdmin)
    .map((g) => (g.children ? { ...g, children: g.children.filter((c) => !c.adminOnly || isAdmin) } : g))
    .filter((g) => !g.children || g.children.length > 0)
  return (
    <aside className={'app-sidebar' + (collapsed ? ' collapsed' : '')}>
      <button className="brand" onClick={onToggle} aria-label="Toggle menu" title="Toggle menu">
        <Logo showText={!collapsed} />
      </button>
      <nav className="sidebar-menu">
        <div className="menu-heading">Apps</div>
        <a href={`${PORTAL_URL}/app/home`} title="My Applications" className="menu-link">
          <i className="bx bx-grid-alt" />
          <span>My Applications</span>
        </a>
        {menu.map((g, i) => (
          <div key={i}>
            {g.heading && <div className="menu-heading">{g.heading}</div>}
            <GroupItem group={g} collapsed={collapsed} onExpand={() => collapsed && onToggle()} />
          </div>
        ))}
      </nav>
    </aside>
  )
}
