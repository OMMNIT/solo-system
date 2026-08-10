import LoginForm from "../components/LoginForm";

export default function LoginPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#05020b] text-white">

      {/* Background Glow */}
      <div className="absolute left-1/2 top-0 h-[700px] w-[700px] -translate-x-1/2 rounded-full bg-purple-700/20 blur-[220px]" />

      <div className="absolute left-[-150px] top-[250px] h-[350px] w-[350px] rounded-full bg-fuchsia-600/10 blur-[180px]" />

      <div className="absolute right-[-150px] bottom-0 h-[400px] w-[400px] rounded-full bg-violet-600/10 blur-[180px]" />

      <div className="relative z-10 flex min-h-screen items-center justify-center px-6">

        <LoginForm />

      </div>

    </main>
  );
}