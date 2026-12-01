import React, { useState } from 'react';

interface AuthScreenProps {
  defaultEmail: string;
  onLogin: (email: string) => void;
  onRegister: (name: string, email: string) => void;
}

export function AuthScreen({ defaultEmail, onLogin, onRegister }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'recover'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState(defaultEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const isRegister = mode === 'register';
  const isRecover = mode === 'recover';

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Ingresa un correo electrónico válido.');
      return;
    }

    if (isRecover) {
      setInfoMsg(
        `Modo demostración: cuando conectemos Supabase Auth, enviaremos un enlace de recuperación a ${trimmedEmail}.`
      );
      return;
    }

    if (password.trim().length < 6) {
      setErrorMsg('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    if (isRegister) {
      const trimmedName = name.trim();
      if (trimmedName.length < 2) {
        setErrorMsg('Ingresa tu nombre completo para crear tu cuenta.');
        return;
      }
      // Password is validated in memory only and never persisted in localStorage
      onRegister(trimmedName, trimmedEmail);
      return;
    }

    onLogin(trimmedEmail);
  }

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-8 bg-background text-on-surface font-body">
      <main className="w-full max-w-md flex flex-col gap-6">
        <header className="flex flex-col items-center text-center gap-2">
          <div className="w-12 h-12 rounded-md bg-primary text-on-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
              school
            </span>
          </div>
          <h1 className="font-headline text-headline-lg text-on-surface">Mi Promedio</h1>
          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            Registra tus notas y revisa tu situación escolar en un solo lugar.
          </p>
        </header>

        <section className="bg-surface border border-outline-variant rounded-md p-6 flex flex-col gap-5">
          {!isRecover ? (
            <div role="tablist" aria-label="Modo de acceso" className="grid grid-cols-2 gap-1 p-1 rounded bg-surface-container">
              <button
                type="button"
                role="tab"
                aria-selected={!isRegister}
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={
                  !isRegister
                    ? 'py-2 px-3 rounded-sm bg-surface text-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change'
                    : 'py-2 px-3 rounded-sm text-on-surface-variant hover:text-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change'
                }
              >
                <span>Iniciar sesión</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isRegister}
                onClick={() => {
                  setMode('register');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className={
                  isRegister
                    ? 'py-2 px-3 rounded-sm bg-surface text-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change'
                    : 'py-2 px-3 rounded-sm text-on-surface-variant hover:text-on-surface font-label text-label-lg transition-colors duration-state-change ease-state-change'
                }
              >
                <span>Crear cuenta</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 pb-1 border-b border-outline-variant">
              <h2 className="font-title text-title-md text-on-surface">Recuperar contraseña</h2>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className="font-label text-label-md text-primary hover:underline"
              >
                Volver
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded bg-error-container text-on-error-container font-body text-body-sm">
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="p-3 rounded bg-primary-container text-on-primary-container font-body text-body-sm">
              {infoMsg}
            </div>
          )}

          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            {isRegister && (
              <label className="flex flex-col gap-1.5">
                <span className="font-label text-label-md text-on-surface">Nombre del estudiante</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej. Sofía Morales"
                  autoComplete="name"
                  className="w-full rounded border border-outline-variant bg-surface px-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>
            )}

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-on-surface">Correo electrónico</span>
              <div className="relative flex items-center">
                <span className="material-symbols-outlined text-[18px] text-outline absolute left-3 pointer-events-none" aria-hidden="true">
                  mail
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu.correo@colegio.cl"
                  inputMode="email"
                  autoComplete="email"
                  className="w-full rounded border border-outline-variant bg-surface pl-10 pr-3.5 py-2.5 font-body text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            </label>

            {!isRecover && (
              <label className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-on-surface">Contraseña</span>
                  {!isRegister && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode('recover');
                        setErrorMsg(null);
                        setInfoMsg(null);
                      }}
                      className="font-label text-label-sm text-primary hover:underline"
                    >
                      Recuperar contraseña
                    </button>
                  )}
                </div>
                <div className="relative flex items-center">
                  <span className="material-symbols-outlined text-[18px] text-outline absolute left-3 pointer-events-none" aria-hidden="true">
                    lock
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    className="w-full rounded border border-outline-variant bg-surface pl-10 pr-10 py-2.5 font-body text-body-md text-on-surface placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label="Mostrar u ocultar contraseña"
                    className="absolute right-2.5 p-1 text-outline hover:text-on-surface"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </label>
            )}

            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-primary text-on-primary hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
              >
                <span className="font-label text-label-lg">
                  {isRecover
                    ? 'Enviar instrucciones'
                    : isRegister
                      ? 'Crear cuenta'
                      : 'Iniciar sesión'}
                </span>
              </button>

              {mode === 'login' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMsg(null);
                    setInfoMsg(null);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-surface text-primary border border-outline-variant hover:bg-primary-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
                >
                  <span className="font-label text-label-lg">Crear cuenta</span>
                </button>
              )}
            </div>
          </form>

          <p className="font-body text-body-sm text-on-surface-variant text-center">
            Modo demostración local · Preparado para Supabase Auth
          </p>
        </section>
      </main>
    </div>
  );
}
