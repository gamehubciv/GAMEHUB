export function parseRound(d: any) {
  const values = d?.stopCoefficients ?? d?.stop_coefficients;
  const raw = Array.isArray(values) ? values[0] : values;
  if (raw == null || raw === "") return null;
  const id = d.roundConfig?.id;
  const x = Number(raw);
  if (
    !["string", "number"].includes(typeof id) ||
    !String(id).trim() ||
    !["string", "number"].includes(typeof raw) ||
    !Number.isFinite(x) ||
    x < 1
  )
    throw Error("Données invalides");
  return { x, id: String(id) };
}
export function collect(
  receive: (x: number, id: string) => void,
  status: (s: string) => void,
  stop: () => void,
) {
  let active = true,
    timer: ReturnType<typeof setTimeout>,
    controller: AbortController,
    delay = 4000;
  async function poll() {
    controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(
        "https://crash-gateway-grm-cr.gamedev-tech.cc/state",
        {
          signal: controller.signal,
          credentials: "omit",
          headers: { Accept: "application/json", "Cache-Control": "no-cache" },
        },
      );
      if (!active) return;
      if (!response.ok) {
        if ([401, 403].includes(response.status)) {
          stop();
          status("Accès refusé : autorisation du fournisseur requise.");
          return;
        }
        if (response.status === 429) delay = 30000;
        throw Error();
      }
      const round = parseRound(await response.json());
      if (!active) return;
      status(round ? "Connecté" : "En attente de fin de manche");
      if (round) receive(round.x, round.id);
      delay = 4000;
    } catch {
      if (active) {
        delay = Math.min(delay * 2, 60000);
        status(`Source indisponible · nouvel essai dans ${delay / 1000} s`);
      }
    } finally {
      clearTimeout(timeout);
      if (active) timer = setTimeout(poll, delay);
    }
  }
  poll();
  return () => {
    active = false;
    clearTimeout(timer);
    controller.abort();
  };
}
