import MPCSample from '@/components/MPCSample';

export default function Home() {
  return (
    <main className="min-h-screen bg-[#1a1a1a] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#2a2a2a] via-[#111] to-black flex items-center justify-center p-4">
      <div className="relative">
        <div className="absolute -inset-10 bg-black/50 blur-3xl rounded-full pointer-events-none"></div>
        <MPCSample />
      </div>
    </main>
  );
}
