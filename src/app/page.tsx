import { DeviceTablet, Desktop, ArrowRight, Lock, UserPlus } from '@phosphor-icons/react/dist/ssr';

export default function LandingPage() {
  return (
    <div className="relative min-h-screen text-slate-900 flex flex-col justify-between p-6 md:p-8 overflow-hidden">
      <img
        src="/assets/circuit-h.png"
        alt=""
        aria-hidden="true"
        className="fixed top-20 left-0 w-64 md:w-80 -z-10 opacity-30 pointer-events-none select-none"
      />
      <img
        src="/assets/circuit-v.png"
        alt=""
        aria-hidden="true"
        className="fixed top-16 right-0 w-44 md:w-56 -z-10 opacity-30 pointer-events-none select-none"
      />

      <header className="relative z-10 max-w-5xl w-full mx-auto flex items-center justify-between bg-white/80 backdrop-blur-md border border-slate-200/80 p-4 rounded-xl shadow-xs">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="Kavya" className="h-9 w-auto object-contain" />
        </div>

        <a
          href="/admin/login"
          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-md transition-colors flex items-center gap-2"
        >
          <Lock className="w-3.5 h-3.5 text-slate-300" />
          <span>Admin</span>
        </a>
      </header>

      <main className="relative z-10 max-w-4xl mx-auto w-full py-10 space-y-8 text-center">
        <div className="flex flex-col items-center gap-3">
          <img
            src="/assets/kdd-logo.png"
            alt="Kavya Discovery Day"
            className="h-24 md:h-28 w-auto object-contain drop-shadow-sm"
          />
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900">
            EVM KDD Voting
          </h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left pt-2">
          <a
            href="/register"
            className="group relative overflow-hidden bg-white/90 backdrop-blur-md border border-slate-200/90 hover:border-slate-900 rounded-xl p-6 transition-all flex flex-col justify-between shadow-xs hover:shadow-md"
          >
            <img
              src="/assets/ai-head.png"
              alt=""
              aria-hidden="true"
              className="absolute -right-4 -bottom-4 w-24 h-24 object-contain opacity-15 group-hover:opacity-25 transition-opacity pointer-events-none"
            />
            <div className="space-y-3 relative z-10">
              <UserPlus className="w-6 h-6 text-slate-900" />
              <h2 className="text-xl font-bold text-slate-900">
                Voter Registration
              </h2>
            </div>

            <div className="mt-6 flex items-center gap-2 text-xs font-medium text-slate-900 relative z-10">
              <span>Open</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </a>

          <a
            href="/vote"
            className="group relative overflow-hidden bg-white/90 backdrop-blur-md border border-slate-200/90 hover:border-blue-600 rounded-xl p-6 transition-all flex flex-col justify-between shadow-xs hover:shadow-md"
          >
            <img
              src="/assets/atom.png"
              alt=""
              aria-hidden="true"
              className="absolute -right-4 -bottom-4 w-24 h-24 object-contain opacity-15 group-hover:opacity-25 transition-opacity pointer-events-none"
            />
            <div className="space-y-3 relative z-10">
              <DeviceTablet className="w-6 h-6 text-blue-600" />
              <h2 className="text-xl font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                Voting Kiosk
              </h2>
            </div>

            <div className="mt-6 flex items-center gap-2 text-xs font-medium text-blue-600 relative z-10">
              <span>Open</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </a>

          <a
            href="/admin/dashboard"
            className="group relative overflow-hidden bg-white/90 backdrop-blur-md border border-slate-200/90 hover:border-slate-900 rounded-xl p-6 transition-all flex flex-col justify-between shadow-xs hover:shadow-md"
          >
            <img
              src="/assets/circuit-h.png"
              alt=""
              aria-hidden="true"
              className="absolute -right-6 -bottom-2 w-28 object-contain opacity-20 group-hover:opacity-35 transition-opacity pointer-events-none"
            />
            <div className="space-y-3 relative z-10">
              <Desktop className="w-6 h-6 text-slate-700" />
              <h2 className="text-xl font-bold text-slate-900">
                Admin Panel
              </h2>
            </div>

            <div className="mt-6 flex items-center gap-2 text-xs font-medium text-slate-900 relative z-10">
              <span>Open</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </div>
          </a>
        </div>
      </main>

      <div className="relative z-10 max-w-4xl w-full mx-auto flex flex-col items-center">
        <img
          src="/assets/globe-arc.png"
          alt=""
          aria-hidden="true"
          className="w-full max-w-2xl h-auto object-contain opacity-85 pointer-events-none -mb-1"
        />
        <footer className="w-full text-center text-xs text-slate-600 border-t border-slate-200/80 pt-4 font-normal">
          EVM KDD
        </footer>
      </div>
    </div>
  );
}
