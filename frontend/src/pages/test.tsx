import DraggableShakingImage from './BugDraggableImage';

export default function TestDraggablePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white p-12 flex flex-col items-center justify-center">
      <h1 className="text-2xl font-bold mb-6">Zone de test : Statue instable</h1>
      <p className="text-sm text-slate-400 mb-8">
        Clique et glisse l'image horizontalement entre -100px et 100px pour observer l'anomalie.
      </p>
      
      <div className="border border-cyan-500/30 p-8 rounded-lg bg-cyan-950/20 shadow-[0_0_20px_rgba(0,229,255,0.1)]">
        <DraggableShakingImage src="/Bug/statue.jpg" alt="Statue test" />
      </div>
    </div>
  );
}