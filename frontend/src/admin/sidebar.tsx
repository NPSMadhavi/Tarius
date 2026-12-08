import React from 'react';
import tariusLogo from '../assets/tarius-logo.png';

export type AdminModule = 'banner' | 'services' | 'products' | 'enquiry' | 'subscribe';

export interface SidebarNavItem {
  id: AdminModule;
  label: string;
  count: number;
}

interface SidebarProps {
  activeModule: AdminModule;
  onSelectModule: (module: AdminModule) => void;
  navItems: SidebarNavItem[];
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeModule,
  onSelectModule,
  navItems,
  onLogout,
}) => {
  return (
    <aside
      style={{
        width: 'clamp(210px, 20vw, 300px)',
        overflowY: 'auto',
        background: '#ffffff',
        borderRight: '1px solid #e5e7eb',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '24px 16px',
        boxSizing: 'border-box',
        flexShrink: 0,
      }}
    >
      <div>
        <div style={{ padding: '0 10px 24px', borderBottom: '1px solid #f3f4f6' }}>
          <img
            src={tariusLogo}
            alt="Tarius Technology"
            style={{ height: 24, display: 'block', marginBottom: 8 }}
          />
          <span style={{ fontSize: 12, color: '#6b7280', fontWeight: 500 }}>
            Admin Dashboard
          </span>
        </div>

        <nav
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            marginTop: 20,
          }}
        >
          {navItems.map((item) => {
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectModule(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  padding: '11px 14px',
                  borderRadius: 10,
                  border: 'none',
                  background: isActive ? '#ef0715' : 'transparent',
                  color: isActive ? '#ffffff' : '#374151',
                  fontSize: 14,
                  fontWeight: isActive ? 600 : 500,
                  fontFamily: 'inherit',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span>{item.label}</span>
                <span
                  style={{
                    fontSize: 12,
                    padding: '2px 8px',
                    borderRadius: 9999,
                    background: isActive ? 'rgba(255,255,255,0.22)' : '#f3f4f6',
                    color: isActive ? '#ffffff' : '#4b5563',
                  }}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div>
        <button
          type="button"
          onClick={onLogout}
          style={{
            width: '100%',
            padding: '10px 14px',
            borderRadius: 10,
            border: '1px solid #fecaca',
            background: '#fef2f2',
            color: '#ef0715',
            fontSize: 13,
            fontWeight: 600,
            fontFamily: 'inherit',
            cursor: 'pointer',
          }}
        >
          Log out
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
