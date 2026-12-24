# PROJECT-X — Modello di ricavo esclusivamente affiliato

## Regola commerciale non negoziabile

PROJECT-X è gratuito per chi lo utilizza. L'unica fonte di ricavo del sito è costituita dalle commissioni riconosciute dai programmi di affiliazione dei software presentati.

Non vendere o attivare:
- abbonamenti PROJECT-X;
- report, consulenze, servizi o funzionalità a pagamento;
- accessi premium, paywall o checkout per gli utenti.

Analisi, Decision Engine, confronti, tutorial, video, guide e strumenti di pianificazione restano accessibili gratuitamente.

## Indipendenza del motore

Il Decision Engine calcola la compatibilità usando esclusivamente bisogni, funzioni, budget, integrazioni, semplicità, dimensione del team, lingua e scalabilità. Non leggere commissioni, cookie, payout o stato affiliato durante il ranking.

La presenza di un accordo commerciale può cambiare soltanto il link in uscita, mai il punteggio, l'ordine o la spiegazione della raccomandazione. I software non affiliati devono restare eleggibili e collegati al loro sito ufficiale.

## Programmi e link

Configurare su Vercel, solo dopo l'approvazione da parte del fornitore, le variabili:
- `AFFILIATE_SYSTEME`
- `AFFILIATE_PIPEDRIVE`
- `AFFILIATE_GETRESPONSE`
- `AFFILIATE_ACTIVECAMPAIGN`
- `AFFILIATE_HUBSPOT`
- `AFFILIATE_SHOPIFY`
- `AFFILIATE_MAKE`
- `AFFILIATE_BREVO`
- `AFFILIATE_MONDAY`
- `AFFILIATE_SEMRUSH`
- `AFFILIATE_KIT`

Inserire esclusivamente il link referral personale rilasciato dal programma dopo l'accettazione. Non inventare codici, URL o percentuali. Se la variabile manca, il redirect porta al sito ufficiale del fornitore e non deve essere conteggiato come ricavo affiliato.

## Trasparenza e misurazione

- Rendere visibile una disclosure vicino ai link affiliati e nella pagina dedicata.
- Tracciare i clic solo nel rispetto del consenso analytics e della normativa applicabile.
- Distinguere clic affiliati configurati da semplici link ufficiali.
- Misurare visite qualificate, clic, trial, conversioni confermate e commissioni effettivamente approvate.
- Non presentare commissioni pubblicizzate come guadagni garantiti.
- Rivedere periodicamente termini, payout, durata cookie, disponibilità geografica e stato dei programmi; mostrare la data dell'ultima verifica.

## Variabili e servizi non ammessi come monetizzazione

Non configurare né promuovere `PRO_CHECKOUT_URL`, `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID` o checkout Report PRO come fonte di ricavo. Non proporre prodotti o servizi PROJECT-X a pagamento. Eventuali vecchie pagine o endpoint PRO vanno rimossi dalla navigazione e disattivati prima della pubblicazione.

## Video tutorial

Il sistema può usare YouTube Data API v3 tramite la variabile server-side `YOUTUBE_API_KEY`. La chiave non deve mai essere esposta nel browser o committata nel repository. La ricerca deve essere contestuale al compito, privilegiare lingua italiana e contenuti recenti, mostrare fonte/data e distinguere i video esterni dai contenuti ufficiali del fornitore. Se l'API non è configurata, offrire una ricerca YouTube mirata senza inventare risultati.

## Modello di crescita

La crescita economica dipende da traffico organico qualificato, fiducia, pertinenza delle raccomandazioni e conversioni reali. Nessun sistema può garantire un livello di guadagno: ottimizzare per valore al cliente e conversioni approvate, non per commissione teorica più alta.
