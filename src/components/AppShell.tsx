import React from 'react';
import type { AnioEscolar, AppRoute, Perfil } from '../types';
import { getInitials } from '../utils/calculations';

interface AppShellProps {
  perfil: Perfil;
  anioEscolar: AnioEscolar;
  currentPage: AppRoute['page'];
  onNavigate: (route: AppRoute) => void;
  hideMobileDefaultHeader?: boolean;
  mobileCustomHeader?: React.ReactNode;
  children: React.ReactNode;
}

type NavKey = 'dashboard' | 'subjects' | 'simulator' | 'academic-status' | 'profile';

function getActiveNavKey(page: AppRoute['page']): NavKey {
  if (page === 'subject-detail' || page === 'add-grade') return 'subjects';
  return page;
}

export function AppShell({
  perfil,
  anioEscolar,
  currentPage,
  onNavigate,
  hideMobileDefaultHeader = false,
  mobileCustomHeader,
  children,
}: AppShellProps) {
  const activeKey = getActiveNavKey(currentPage);
  const initials = getInitials(perfil.nombre);

  const navItems: Array<{ key: NavKey; label: string; mobileLabel: string; icon: string; route: AppRoute }> = [
    { key: 'dashboard', label: 'Inicio', mobileLabel: 'Inicio', icon: 'home', route: { page: 'dashboard' } },
    { key: 'subjects', label: 'Asignaturas', mobileLabel: 'Asignaturas', icon: 'menu_book', route: { page: 'subjects' } },
    { key: 'simulator', label: 'Simulador', mobileLabel: 'Simulador', icon: 'calculate', route: { page: 'simulator' } },
    {
      key: 'academic-status',
      label: 'Situación académica',
      mobileLabel: 'Situación',
      icon: 'verified',
      route: { page: 'academic-status' },
    },
    { key: 'profile', label: 'Perfil', mobileLabel: 'Perfil', icon: 'person', route: { page: 'profile' } },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background text-on-surface font-body">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-60 md:shrink-0 bg-surface border-r border-outline-variant min-h-screen sticky top-0 self-start">
        <button
          type="button"
          onClick={() => onNavigate({ page: 'dashboard' })}
          className="px-5 py-5 border-b border-outline-variant flex items-center gap-2.5 text-left hover:bg-surface-container-low transition-colors duration-state-change ease-state-change"
        >
          <div className="w-8 h-8 rounded bg-primary text-on-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              school
            </span>
          </div>
          <span className="font-title text-title-md text-on-surface">Mi Promedio</span>
        </button>

        <nav aria-label="Navegación principal" className="flex-1 p-3 flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = activeKey === item.key;
            return (
              <button
                key={item.key}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onNavigate(item.route)}
                className={
                  isActive
                    ? 'flex items-center gap-3 px-3 py-2.5 rounded bg-primary-container text-on-primary-container font-label text-label-lg text-left'
                    : 'flex items-center gap-3 px-3 py-2.5 rounded text-on-surface-variant hover:bg-surface-container hover:text-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change text-left'
                }
              >
                <span
                  className={`material-symbols-outlined text-[20px] ${isActive ? 'icon-filled' : ''}`}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => onNavigate({ page: 'profile' })}
          className="p-4 border-t border-outline-variant flex items-center gap-3 text-left hover:bg-surface-container-low transition-colors duration-state-change ease-state-change"
        >
          <div className="w-9 h-9 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-label text-label-lg shrink-0">
            {initials}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-label text-label-md text-on-surface truncate">{perfil.nombre}</span>
            <span className="font-body text-body-sm text-on-surface-variant truncate">
              {anioEscolar.curso} · {anioEscolar.anio}
            </span>
          </div>
        </button>
      </aside>

      {/* Mobile Header */}
      {mobileCustomHeader
        ? mobileCustomHeader
        : !hideMobileDefaultHeader && (
            <header className="md:hidden sticky top-0 z-20 bg-surface border-b border-outline-variant px-4 py-3 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'dashboard' })}
                className="flex items-center gap-2"
              >
                <div className="w-7 h-7 rounded bg-primary text-on-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    school
                  </span>
                </div>
                <span className="font-title text-title-md text-on-surface">Mi Promedio</span>
              </button>
              <span className="font-label text-label-sm text-on-surface-variant px-2.5 py-1 rounded-full bg-surface-container">
                {anioEscolar.curso}
              </span>
            </header>
          )}

      {/* Main Content */}
      <main className="flex-1 px-4 py-6 md:px-8 md:py-8">{children}</main>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden sticky bottom-0 z-20 bg-surface border-t border-outline-variant grid grid-cols-5"
      >
        {navItems.map((item) => {
          const isActive = activeKey === item.key;
          return (
            <button
              key={item.key}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onNavigate(item.route)}
              className={
                isActive
                  ? 'flex flex-col items-center justify-center py-2 px-1 text-primary gap-0.5'
                  : 'flex flex-col items-center justify-center py-2 px-1 text-on-surface-variant gap-0.5'
              }
            >
              <span
                className={`material-symbols-outlined text-[22px] ${isActive ? 'icon-filled' : ''}`}
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <span className="font-label text-label-sm">{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
