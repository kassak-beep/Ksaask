import React, { useState } from 'react';
import { ResilientImage } from '../components/ResilientImage';
import { STORE_LOGO_URL } from '../data/initialData';
import { UserRole } from '../types';

interface LoginScreenProps {
  initialRole?: UserRole;
  onAuthenticated: (role: UserRole, name: string, phone: string) => void;
}

const ROLES: UserRole[] = ['زبون', 'موظف', 'سائق'];

const DEFAULT_NAMES: Record<UserRole, string> = {
  زبون: 'أحمد علي المصراتي',
  موظف: 'محمود الفيتوري',
  سائق: 'خالد الترهوني',
};

export const LoginScreen: React.FC<LoginScreenProps> = ({
  initialRole = 'زبون',
  onAuthenticated,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [phone, setPhone] = useState('091 842 9103');
  const [code, setCode] = useState('408210');
  const [showCode, setShowCode] = useState(false);
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [registerSuccess, setRegisterSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim() || !code.trim()) {
      setErrorMsg('يرجى إدخال رقم الهاتف ورمز التسجيل للمتابعة.');
      return;
    }
    setErrorMsg('');
    setLoginSuccess(true);
    setTimeout(() => {
      onAuthenticated(selectedRole, DEFAULT_NAMES[selectedRole], phone.trim());
    }, 550);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regPhone.trim()) {
      setErrorMsg('يرجى إدخال الاسم الكامل ورقم الهاتف لإتمام التسجيل.');
      return;
    }
    setErrorMsg('');
    setRegisterSuccess(true);
    setTimeout(() => {
      onAuthenticated('زبون', regName.trim(), regPhone.trim());
    }, 650);
  };

  return (
    <div className="min-h-full w-full bg-light-surface py-section flex flex-col justify-center gap-gutter-xl">
      {/* Brand Identity Header */}
      <header className="px-page-margin flex flex-col items-center text-center gap-gutter-md">
        <div className="w-24 h-24 rounded-xl bg-light-surface-container-lowest border border-light-outline-variant/50 shadow-sm p-gutter-sm flex items-center justify-center">
          <ResilientImage
            src={STORE_LOGO_URL}
            alt="شعار كصك ستور"
            className="w-full h-full object-contain"
            fallbackIcon="storefront"
          />
        </div>
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            أهلاً بك في كصك ستور
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            معرض مواد منزلية • تسوق وتوصيل سريع
          </p>
        </div>
      </header>

      {/* Auth Card (Login / New Registration) */}
      <main className="px-page-margin">
        <article className="bg-light-surface-container-lowest text-light-on-surface rounded-lg p-gutter-xl shadow-sm border border-light-outline-variant/50 flex flex-col gap-gutter-lg">
          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  تسجيل الدخول
                </h2>
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  اختر نوع الحساب وأدخل رقم الهاتف ورمز التسجيل
                </p>
              </div>

              {/* Role Selector (Customer / Staff / Driver) */}
              <div
                role="radiogroup"
                aria-label="نوع الحساب"
                className="grid grid-cols-3 gap-gutter-xs bg-light-surface-container-low p-gutter-xs rounded-full border border-light-outline-variant/40"
              >
                {ROLES.map((role) => {
                  const active = selectedRole === role;
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => {
                        setSelectedRole(role);
                        setLoginSuccess(false);
                        setErrorMsg('');
                      }}
                      className={`min-h-[36px] px-gutter-sm rounded-full font-label text-label-sm transition-colors duration-state-change whitespace-nowrap ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-transparent text-light-on-surface-variant hover:bg-light-surface-container'
                      }`}
                    >
                      {role}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-gutter-md">
                {/* Phone Number */}
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="login-phone"
                    className="font-label text-label-lg text-light-on-surface"
                  >
                    رقم الهاتف
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined text-[20px] text-light-on-surface-variant absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                      call
                    </span>
                    <input
                      id="login-phone"
                      type="tel"
                      inputMode="tel"
                      dir="ltr"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="091 234 5678"
                      className="w-full min-h-12 pr-11 pl-4 rounded bg-light-surface-container-low border border-light-outline-variant/70 font-mono text-mono-md text-light-on-surface text-right placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none tabular-nums"
                    />
                  </div>
                </div>

                {/* Registration Code / PIN */}
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="login-code"
                    className="font-label text-label-lg text-light-on-surface"
                  >
                    رمز التسجيل
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined text-[20px] text-light-on-surface-variant absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                      lock
                    </span>
                    <input
                      id="login-code"
                      type={showCode ? 'text' : 'password'}
                      inputMode="numeric"
                      dir="ltr"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      placeholder="••••••"
                      className="w-full min-h-12 pr-11 pl-11 rounded bg-light-surface-container-low border border-light-outline-variant/70 font-mono text-mono-md text-light-on-surface text-right placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCode((s) => !s)}
                      aria-label="إظهار أو إخفاء رمز التسجيل"
                      className="w-10 h-10 absolute left-1 top-1/2 -translate-y-1/2 flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface rounded-full"
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {showCode ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {errorMsg && (
                <div className="p-gutter-md rounded bg-light-error-container text-light-on-error-container flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-[20px]">error</span>
                  <p className="font-body text-body-md">{errorMsg}</p>
                </div>
              )}

              {loginSuccess && (
                <div className="p-gutter-md rounded bg-success-container text-on-success-container flex items-center gap-gutter-sm">
                  <span
                    className="material-symbols-outlined text-[20px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    check_circle
                  </span>
                  <p className="font-body text-body-md">
                    {selectedRole === 'زبون'
                      ? 'تم التحقق من بياناتك، جاري فتح المعرض...'
                      : selectedRole === 'موظف'
                        ? 'تم التحقق، جاري فتح لوحة موظف المحل...'
                        : 'تم التحقق، جاري فتح واجهة مندوب التوصيل...'}
                  </p>
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-12 px-gutter-xl rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container active:scale-[0.98] transition-colors duration-state-change ease-state-change"
              >
                <span className="font-label text-label-lg">دخول إلى الحساب</span>
              </button>

              <div className="pt-gutter-sm border-t border-light-outline-variant/40 flex items-center justify-center gap-gutter-xs">
                <span className="font-body text-body-md text-light-on-surface-variant">
                  غير مسجل؟
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setErrorMsg('');
                    setRegisterSuccess(false);
                  }}
                  className="px-gutter-sm py-gutter-xs rounded-full text-light-primary hover:bg-light-primary/10 transition-colors duration-state-change"
                >
                  <span className="font-label text-label-lg">تسجيل جديد</span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  تسجيل حساب جديد
                </h2>
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  أدخل اسمك ورقم هاتفك لإتمام التسجيل
                </p>
              </div>

              <div className="flex flex-col gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="reg-name"
                    className="font-label text-label-lg text-light-on-surface"
                  >
                    الاسم الكامل
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined text-[20px] text-light-on-surface-variant absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                      person
                    </span>
                    <input
                      id="reg-name"
                      type="text"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      placeholder="مثال: سالم محمد الورفلي"
                      className="w-full min-h-12 pr-11 pl-4 rounded bg-light-surface-container-low border border-light-outline-variant/70 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-gutter-xs">
                  <label
                    htmlFor="reg-phone"
                    className="font-label text-label-lg text-light-on-surface"
                  >
                    رقم الهاتف
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined text-[20px] text-light-on-surface-variant absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                      call
                    </span>
                    <input
                      id="reg-phone"
                      type="tel"
                      inputMode="tel"
                      dir="ltr"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="091 234 5678"
                      className="w-full min-h-12 pr-11 pl-4 rounded bg-light-surface-container-low border border-light-outline-variant/70 font-mono text-mono-md text-light-on-surface text-right placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:outline-none tabular-nums"
                    />
                  </div>
                </div>
              </div>

              {errorMsg && (
                <div className="p-gutter-md rounded bg-light-error-container text-light-on-error-container flex items-center gap-gutter-sm">
                  <span className="material-symbols-outlined text-[20px]">error</span>
                  <p className="font-body text-body-md">{errorMsg}</p>
                </div>
              )}

              {registerSuccess && (
                <div className="p-gutter-md rounded bg-success-container text-on-success-container flex items-center gap-gutter-sm">
                  <span
                    className="material-symbols-outlined text-[20px]"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    verified
                  </span>
                  <p className="font-body text-body-md text-pretty">
                    تم تسجيل حسابك بنجاح! يمكنك الآن تصفح فئات كصك ستور وإرسال طلباتك.
                  </p>
                </div>
              )}

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-12 px-gutter-xl rounded-full bg-light-primary text-light-on-primary shadow-sm hover:bg-light-primary-container active:scale-[0.98] transition-colors duration-state-change ease-state-change"
              >
                <span className="font-label text-label-lg">إتمام التسجيل</span>
              </button>

              <div className="pt-gutter-sm border-t border-light-outline-variant/40 flex items-center justify-center gap-gutter-xs">
                <span className="font-body text-body-md text-light-on-surface-variant">
                  لديك حساب بالفعل؟
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setErrorMsg('');
                    setLoginSuccess(false);
                  }}
                  className="px-gutter-sm py-gutter-xs rounded-full text-light-primary hover:bg-light-primary/10 transition-colors duration-state-change"
                >
                  <span className="font-label text-label-lg">تسجيل الدخول</span>
                </button>
              </div>
            </form>
          )}
        </article>
      </main>
    </div>
  );
};
