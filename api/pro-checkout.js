export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  return res.status(410).json({
    success: false,
    disabled: true,
    error: "Il checkout PROJECT-X è disattivato. Tutte le funzionalità per gli utenti sono gratuite; il sito monetizza esclusivamente tramite affiliazioni software."
  });
}
