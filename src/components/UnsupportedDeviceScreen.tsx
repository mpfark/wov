export function UnsupportedDeviceScreen() {
  return (
    <main className="flex min-h-screen items-center justify-center parchment-bg px-6">
      <div className="max-w-sm text-center ornate-border bg-card/80 p-6 space-y-3">
        <h1 className="font-display text-2xl text-primary text-glow">Wayfarers of Varneth</h1>
        <p className="text-sm text-foreground">Wayfarers of Varneth understøtter ikke mobiltelefoner.</p>
        <p className="text-sm text-muted-foreground">Brug en stor tablet eller en computer.</p>
      </div>
    </main>
  );
}
