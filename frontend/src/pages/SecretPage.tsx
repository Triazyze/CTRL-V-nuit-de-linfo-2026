export default function SecretPage() {
  return (
    <div 
      className="relative flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden bg-cover bg-center select-none"
      style={{ backgroundImage: "url('/Bug/SecretRoom.jpeg')" }}
    >
      {/* Optionnel : un voile sombre léger si tu veux contraster le contenu par-dessus */}
      <div className="absolute inset-0 bg-black/20 pointer-events-none" />

    </div>
  );
}
