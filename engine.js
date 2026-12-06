/* =========================================================
   PROJECT-X — SOFTWARE DECISION ENGINE
   Versione 1.6.0 USER-FIRST
   ========================================================= */

(function () {
  "use strict";

  /* =========================================================
     1. CONFIGURAZIONE
     ========================================================= */

  const CONFIG = {
    VERSION: "1.6.0",

    MAX_STACK_TOOLS: 4,

    MIN_PRIMARY_COMPATIBILITY: 50,
    MIN_STACK_COMPATIBILITY: 55,
    MIN_COMPLEMENTARY_COVERAGE: 12,
    MIN_NEW_COVERAGE: 12,

    MIN_PRIMARY_GAP: 18,
    MIN_GAP_IMPROVEMENT: 10,
    MIN_COMPLEMENTARY_CAPABILITY: 60,

    MAX_REDUNDANCY_PENALTY: 30,
    CATEGORY_REDUNDANCY_PENALTY: 14,
    STRONG_CATEGORY_REDUNDANCY_PENALTY: 20,

    EXISTING_TOOL_MAX_BONUS: 15,
    PRESERVE_TOOL_MAX_BONUS: 15,
    INTEGRATION_MAX_BONUS: 10,

    COMPATIBILITY_TIE_THRESHOLD: 3,

    ENABLE_HARD_FILTERS: true,
    ALLOW_SOFT_FALLBACK: true,

    DEFAULT_NEED_SCALE: 10,

    WEIGHTS: {
      needs: 35,
      functionality: 15,
      budget: 15,
      integrations: 10,
      simplicity: 10,
      team: 5,
      countryLanguage: 5,
      scalability: 5
    },

    BUSINESS_WEIGHTS: {
      commission: 25,
      recurring: 25,
      conversion: 20,
      productPrice: 10,
      attribution: 10,
      marketSize: 5,
      reliability: 5
    }
  };


  const NEEDS = [
    "crm",
    "automation",
    "email",
    "followup",
    "sales",
    "quotes",
    "excel",
    "marketing",
    "projects",
    "documents",
    "appointments",
    "ecommerce",
    "commercePlatform",
    "accounting",
    "support",
    "website",
    "emailOps",
    "seo",
    "social",
    "ai"
  ];


  const NEED_LABELS = {
    crm: "Gestione clienti",
    automation: "Automazioni",
    email: "Email",
    followup: "Follow-up",
    sales: "Vendite",
    quotes: "Preventivi",
    excel: "Excel / dati",
    marketing: "Marketing",
    projects: "Gestione progetti",
    documents: "Documenti",
    appointments: "Appuntamenti",
    ecommerce: "E-commerce",
    commercePlatform: "Piattaforma e-commerce",
    accounting: "Contabilità e fatture",
    support: "Assistenza clienti",
    website: "Siti web",
    emailOps: "Gestione operativa delle email",
    seo: "SEO e posizionamento",
    social: "Contenuti e social media",
    ai: "AI"
  };


  /* =========================================================
     2. PRIMARY ROLES
     ========================================================= */

  const PRIMARY_ROLES = {

    crmSales: {
      label: "CRM & Vendite",

      needs: {
        crm: 1,
        sales: 1,
        followup: 1,
        automation: 0.65,
        quotes: 0.45,
        email: 0.35
      },

      keywords: [
        "crm",
        "clienti",
        "cliente",
        "lead",
        "commerciale",
        "vendite",
        "vendita",
        "sales",
        "follow up",
        "follow-up",
        "pipeline",
        "preventivi",
        "preventivo"
      ]
    },


    quotes: {
      label: "Preventivi e offerte",
      needs: {
        quotes: 1,
        sales: 0.6,
        documents: 0.3,
        automation: 0.2,
        crm: 0.15
      },
      keywords: [
        "preventivo","preventivi","offerta","offerte","quotazione","quotazioni",
        "proposta commerciale","proposte commerciali","generare preventivi","inviare preventivi"
      ]
    },


    marketing: {
      label: "Marketing",

      needs: {
        marketing: 1,
        email: 0.3,
        automation: 0.3,
        ecommerce: 0.15,
        ai: 0.2
      },

      keywords: [
        "marketing",
        "campagne",
        "ads",
        "advertising",
        "newsletter",
        "acquisizione",
        "brand",
        "campagna pubblicitaria"
      ]
    },


    projects: {
      label: "Gestione Progetti",

      needs: {
        projects: 1,
        automation: 0.55,
        documents: 0.35,
        crm: 0.25
      },

      keywords: [
        "progetti",
        "project",
        "attivita",
        "task",
        "scadenze progetto",
        "scadenze dei progetti",
        "team",
        "workflow",
        "lavori",
        "commesse"
      ]
    },


    emailOperations: {
      label: "Email operative e smistamento",
      needs: { emailOps: 1, automation: 0.5, email: 0.15, documents: 0.1 },
      keywords: ["email","e-mail","mail","posta","inbox","casella","smistare","filtrare","posta in arrivo"]
    },


    seo: {
      label: "SEO e posizionamento",
      needs: { seo: 1, marketing: 0.25, excel: 0.1 },
      keywords: ["seo","posizionamento su google","parole chiave","keyword research","ottimizzazione seo","traffico organico","link building"]
    },


    social: {
      label: "Social e contenuti",
      needs: { social: 1, marketing: 0.35, documents: 0.15 },
      keywords: ["social","social media","gestire i social","pianificare post","contenuti social","post social"]
    },


    appointments: {
      label: "Appuntamenti",

      needs: {
        appointments: 1,
        automation: 0.25,
        email: 0.1,
        crm: 0.05
      },

      keywords: [
        "appuntamenti",
        "prenotazioni",
        "booking",
        "agenda",
        "calendario",
        "riunioni",
        "meeting"
      ]
    },


    documents: {
      label: "Documenti",

      needs: {
        documents: 1,
        automation: 0.15,
        email: 0.12,
        ai: 0.05,
        excel: 0.05
      },

      keywords: [
        "documenti",
        "documento",
        "pdf",
        "contratti",
        "contratto",
        "archivio",
        "firma",
        "firme"
      ]
    },


    data: {
      label: "Dati / Excel",

      needs: {
        excel: 1,
        automation: 0.65,
        ai: 0.25,
        projects: 0.2
      },

      keywords: [
        "excel",
        "dati",
        "report",
        "dashboard",
        "tabelle",
        "analisi",
        "analizzare",
        "numeri"
      ]
    },


    accounting: {
      label: "Contabilità",
      needs: {
        accounting: 1,
        quotes: 0.65,
        documents: 0.55,
        excel: 0.45,
        automation: 0.35
      },
      keywords: ["fatture","fatturazione","contabilità","contabilita","pagamenti","incassi","prima nota","accounting","billing"]
    },

    support: {
      label: "Assistenza clienti",
      needs: {
        support: 1,
        crm: 0.7,
        email: 0.4,
        followup: 0.5,
        automation: 0.35
      },
      keywords: ["assistenza","supporto","supporto clienti","richieste di supporto","ticket","richieste di assistenza","help desk","helpdesk","customer support"]
    },

    website: {
      label: "Siti web",
      needs: {
        website: 1,
        marketing: 0.75,
        ecommerce: 0.25,
        documents: 0.15
      },
      keywords: ["sito web","sito internet","creare un sito","creare siti","landing page","pagina web","website","web design"]
    },

    ecommerce: {
      label: "E-commerce",

      needs: {
        commercePlatform: 1,
        ecommerce: 0.55,
        sales: 0.2,
        automation: 0.1
      },

      keywords: [
        "e-commerce",
        "ecommerce",
        "shop",
        "negozio online",
        "vendere online",
        "prodotti",
        "ordini",
        "carrello",
        "online store"
      ]
    },


    automation: {
      label: "Automazione",

      needs: {
        automation: 1,
        ai: 0.45,
        email: 0.15,
        documents: 0.1
      },

      keywords: [
        "automatizzare",
        "automazione",
        "automazioni",
        "automatico",
        "ripetitive",
        "workflow",
        "integrazioni",
        "integrare",
        "ai",
        "intelligenza artificiale"
      ]
    }

  };


  /* =========================================================
     3. UTILITY
     ========================================================= */

  function clamp(value, min, max) {

    const n = Number(value);

    if (!Number.isFinite(n)) {
      return min;
    }

    return Math.max(
      min,
      Math.min(max, n)
    );
  }


  function round(value, decimals) {

    const p = Math.pow(
      10,
      decimals || 0
    );

    return Math.round(
      Number(value || 0) * p
    ) / p;
  }


  function normalizeText(value) {

    return String(
      value == null ? "" : value
    )
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\w\s€+-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }


  /* =========================================================
     3B. HUMAN NEED INTERPRETATION
     ========================================================= */

  const NEED_INTENTS = [
    { id:"file-organization", label:"Organizzazione dei file", summary:"Mettere ordine in file e cartelle e ridurre il lavoro manuale.", keywords:["file","files","cartella","cartelle","desktop","download","pdf","documenti","documento","spostare","sposta","rinominare","rinomina","archiviare","archivia","archivio","computer","pc"], profile:{documents:92,automation:88,excel:20}, preferredToolId:"power-automate" },
    { id:"data-transfer-automation", label:"Automazione del passaggio dati", summary:"Collegare strumenti e spostare dati automaticamente senza copia-incolla.", keywords:["copiare dati","copiando dati","copia dati","trasferire dati","passare dati","da excel a","da excel nelle","tra excel e","tra excel ed","dati nelle email"], profile:{automation:100,excel:92,email:88,documents:42}, preferredToolId:"power-automate" },
    { id:"ocr-documents", label:"Digitalizzazione di documenti e scansioni", summary:"Trasformare documenti e scansioni in file utilizzabili e ricercabili senza ricopiare tutto a mano.", keywords:["ocr","scansioni","scansione","scansionato","scansionati","scanned","estrarre testo","riconoscimento testo"], profile:{documents:96,automation:72,ai:78}, preferredToolId:"adobe-acrobat" },
    { id:"access-management", label:"Controllo degli accessi", summary:"Gestire chi può accedere a sistemi e credenziali in modo più ordinato e sicuro.", keywords:["chi entra","chi accede","accesso ai sistemi","controllare gli accessi","permessi","autorizzazioni","privilegi","account aziendali"], profile:{documents:58,automation:50,ai:40}, preferredToolId:"1password" },
    { id:"password-security", label:"Gestione sicura di password e accessi", summary:"Centralizzare password e credenziali e ridurre la gestione manuale degli accessi.", keywords:["password","passwords","credenziali","accessi","accesso","login","segreti","chiavi","token","account","permessi","autorizzazioni"], profile:{documents:42,automation:44,ai:35}, preferredToolId:"1password" },
    { id:"meeting-transcription", label:"Riunioni e trascrizioni", summary:"Registrare, trascrivere e riassumere riunioni senza prendere tutto a mano.", keywords:["riunione","riunioni","meeting","call","trascrivere","trascrizione","verbale","appunti","registrare","registrazione"], profile:{appointments:58,documents:72,automation:62,ai:90}, preferredToolId:"otter" },
    { id:"form-collection", label:"Raccolta dati con moduli", summary:"Raccogliere richieste e dati in modo ordinato invece di copiarli manualmente.", keywords:["modulo","moduli","form","forms","questionario","iscrizioni","raccolta dati","formulario"], profile:{documents:54,automation:72,excel:64}, preferredToolId:"jotform" },
    { id:"esignature", label:"Firma elettronica", summary:"Inviare, firmare e tracciare documenti senza passaggi cartacei.", keywords:["firmare","firma elettronica","firma digitale","firmare documenti","firme","sign"], profile:{documents:96,automation:58}, preferredToolId:"docusign" },
    { id:"scheduling", label:"Prenotazioni e agenda", summary:"Lasciare che le persone prenotino in autonomia scegliendo gli orari disponibili.", keywords:["appuntamento online","appuntamenti online","prenotazione","prenotazioni","prenotare","prenota","agenda","disponibilita","calendario condiviso","booking","scheduling"], profile:{appointments:100,automation:70,email:35}, preferredToolId:"" },
    { id:"email-management", label:"Gestione operativa delle email", summary:"Smistare, classificare e gestire le email in ingresso e automatizzare le risposte operative.", keywords:["email","e-mail","mail","posta","inbox","casella","molte email","email in ingresso","richieste via email","richieste email","smistare le email","smistare email","smistarle","filtrare le email","classificare le email","gestire le email","gestire email","rispondere alle email","posta elettronica","posta in arrivo","risposte automatiche","programmare le risposte"], profile:{emailOps:100,automation:82,email:35,followup:35}, preferredToolId:"" },
    { id:"repetitive-automation", label:"Automazione del lavoro ripetitivo", summary:"Eliminare passaggi manuali che vengono ripetuti spesso.", keywords:["automatizzare","automazione","automazioni","automatizzare attivita","automatizzare le attivita","ripetitivo","ripetitive","ripetutamente","manuale","manualmente","copia","incolla","copio","incollo","ogni giorno","ogni settimana","perdo tempo","perdo ore","sempre le stesse"], profile:{automation:98,ai:60}, preferredToolId:"power-automate" },
    { id:"excel-data", label:"Lavoro con Excel e dati", summary:"Semplificare attività, dati, report e passaggi ripetitivi in Excel.", keywords:["excel","foglio","fogli","tabella","tabelle","celle","report","dashboard","dati","numeri","csv"], profile:{excel:96,automation:72,ai:42}, preferredToolId:"power-automate" },
    { id:"clients-sales", label:"Gestione di clienti e vendite", summary:"Tenere sotto controllo clienti, lead, richieste e follow-up.", keywords:["contatto","contatti","contatti dei clienti","contatti commerciali","anagrafica clienti","gestire clienti","aumentare vendite","aumentare le vendite","lead","commerciale","vendite","vendita","trattative commerciali","pipeline","follow up","follow-up","richiamare","ricontattare"], profile:{crm:96,sales:88,followup:86,automation:62}, preferredToolId:"hubspot" },
    { id:"quotes", label:"Preventivi e offerte", summary:"Ridurre il lavoro necessario per creare e seguire preventivi e offerte.", keywords:["preventivo","preventivi","offerta","offerte","quotazione","quotazioni"], profile:{quotes:98,sales:72,automation:58}, preferredToolId:"hubspot" },
    { id:"projects", label:"Organizzazione di attività e progetti", summary:"Tenere sotto controllo attività, scadenze e lavori senza perdersi passaggi.", keywords:["progetto","progetti","organizzare progetti","gestire progetti","task","commessa","commesse","lavori","workflow","team","scadenze progetto","scadenze dei progetti"], profile:{projects:94,automation:60,documents:46}, preferredToolId:"" },
    { id:"documents", label:"Gestione documenti", summary:"Centralizzare documenti, contratti e archivi e trovare tutto più facilmente.", keywords:["documenti","documento","gestire documenti","archiviare documenti","contratti","contratto","firma","firme","archivio","archivi","pdf"], profile:{documents:94,automation:58}, preferredToolId:"microsoft-365" },
    { id:"marketing", label:"Marketing e acquisizione clienti", summary:"Organizzare campagne, newsletter e attività di acquisizione clienti in modo più efficace.", keywords:["marketing","campagna","campagne","campagne pubblicitarie","newsletter","ads","advertising","acquisizione","acquisire clienti","acquisizione clienti","email marketing","brand","contenuti","content"], profile:{marketing:100,email:58,automation:45}, preferredToolId:"" },
    { id:"seo", label:"SEO e posizionamento sui motori di ricerca", summary:"Migliorare la visibilità organica, analizzare parole chiave e monitorare i concorrenti.", keywords:["seo","posizionamento su google","parole chiave","keyword research","ottimizzazione seo","traffico organico","link building"], profile:{seo:100,marketing:42,excel:22}, preferredToolId:"" },
    { id:"social-content", label:"Pianificazione di contenuti e social media", summary:"Creare, organizzare e programmare contenuti per i canali social.", keywords:["social","social media","gestire i social","pianificare post","programmare contenuti social","contenuti per i social","contenuti social","post social","programmare post"], profile:{social:100,marketing:48,documents:28}, preferredToolId:"" },
    { id:"accounting", label:"Contabilità, fatture e pagamenti", summary:"Gestire fatturazione, contabilità, incassi e scadenze amministrative con meno lavoro manuale.", keywords:["fattura","fatture","fatturazione","contabilità","contabilita","contabile","pagamenti","incassi","sollecito pagamento","solleciti","prima nota","gestionale contabile","billing"], profile:{accounting:100,quotes:72,documents:68,excel:55,automation:45}, preferredToolId:"" },
    { id:"support", label:"Assistenza e richieste dei clienti", summary:"Organizzare ticket, richieste di assistenza e risposte ai clienti senza perdere segnalazioni.", keywords:["assistenza","supporto","supporto clienti","assistenza clienti","ticket","help desk","helpdesk","customer support","richieste di supporto"], profile:{support:100,crm:64,email:56,followup:62,automation:50}, preferredToolId:"" },
    { id:"website", label:"Creazione di siti web e landing page", summary:"Creare o migliorare un sito, una pagina web o una landing page per presentare un'attività e acquisire contatti.", keywords:["sito web","sito internet","creare un sito","creare siti","realizzare un sito","landing page","pagina web","website","web design"], profile:{website:100,marketing:62,ecommerce:38,documents:12}, preferredToolId:"" },
    { id:"ecommerce", label:"Vendita online ed e-commerce", summary:"Aprire o migliorare un negozio online e gestire catalogo, ordini e pagamenti.", keywords:["e-commerce","ecommerce","negozio online","vendere online","shop online","negozio digitale","ordini online","catalogo prodotti","carrello","online store"], profile:{commercePlatform:100,ecommerce:100,sales:60,marketing:20,automation:35,email:10}, preferredToolId:"" },
    { id:"generic-productivity", label:"Produttività e semplificazione del lavoro", summary:"Ridurre passaggi inutili e trovare uno strumento più semplice per lavorare.", keywords:[], profile:{automation:52,documents:38,projects:30}, preferredToolId:"microsoft-365" }
  ];

  function isGreeting(text) {
    const t=normalizeText(text);
    if(!t) return false;
    const greetings=["ciao","salve","saluti","buongiorno","buonasera","buonanotte","hello","hi","hey","ehi","come stai","come va"];
    return greetings.some(function(g){return t===g||t.indexOf(g+" ")===0||t.indexOf(" "+g)>=0;});
  }

  function interpretNeed(value) {
    const text = normalizeText(value);
    if (!text) {
      return { kind:"empty", label:"", summary:"", confidence:0, profile:{}, matchedIntents:[], preferredToolId:"" };
    }
    if (isGreeting(text)) {
      return { kind:"greeting", id:"greeting", label:"Conversazione", summary:"Un saluto non contiene ancora un bisogno da risolvere.", confidence:100, profile:{}, matchedIntents:[], preferredToolId:"" };
    }

    /*
      Multi-intent diagnosis:
      a real problem often touches more than one process. We combine
      the needs expressed by the user instead of forcing one keyword
      to select a predetermined brand.
    */
    const matches = [];
    NEED_INTENTS.forEach(function(intent) {
      if (!intent.keywords || !intent.keywords.length) return;
      const matched = [];
      let score = 0;
      intent.keywords.forEach(function(keyword) {
        const key = normalizeText(keyword);
        if (!key || matched.indexOf(key) >= 0) return;
        /* Match complete words/phrases, not accidental substrings. */
        const paddedText = " " + text + " ";
        if (paddedText.indexOf(" " + key + " ") < 0) return;
        matched.push(key);
        const phraseBonus = key.indexOf(" ") >= 0 ? 2 : 0;
        score += (key.length >= 12 ? 3 : key.length >= 7 ? 2 : 1) + phraseBonus;
      });
      if (matched.length && score >= 2) {
        matches.push({ intent:intent, score:score, matchedKeywords:matched });
      }
    });

    matches.sort(function(a,b) {
      if (b.score !== a.score) return b.score-a.score;
      return b.matchedKeywords.length-a.matchedKeywords.length;
    });

    /* Ignore weak incidental mentions (for example "contatti" in a website request).
       Secondary needs must contain more than one broad keyword or a substantive phrase. */
    const meaningfulMatches = matches.filter(function(match,index) {
      const highSignal = match.matchedKeywords.some(function(keyword) {
        return [
          "preventivo","preventivi","offerta","offerte","quotazione","quotazioni",
          "fattura","fatture","fatturazione","ticket","help desk","seo","parole chiave",
          "landing page","sito web","social media","e-commerce","negozio online",
          "prenotazioni","richieste via email"
        ].includes(keyword);
      });
      return index === 0 || match.score >= 3 || match.matchedKeywords.length >= 2 || highSignal;
    });

    const profile = {};
    meaningfulMatches.forEach(function(match,index) {
      const weight = index===0 ? 1 : index===1 ? 0.55 : 0.35;
      Object.keys(match.intent.profile || {}).forEach(function(need) {
        const contribution = Number(match.intent.profile[need] || 0) * weight;
        profile[need] = Math.max(Number(profile[need] || 0), contribution);
      });
    });

    const best = meaningfulMatches[0] && meaningfulMatches[0].intent;
    const bestScore = meaningfulMatches[0] ? meaningfulMatches[0].score : 0;
    const secondScore = meaningfulMatches[1] ? meaningfulMatches[1].score : 0;
    const lengthSignal = Math.min(12, Math.floor(text.length / 45) * 3);
    const separationSignal = bestScore ? Math.min(10, Math.max(0, bestScore-secondScore) * 2) : 0;
    const confidence = best
      ? Math.min(96, 48 + Math.min(28, bestScore * 5) + lengthSignal + separationSignal)
      : Math.min(48, 24 + Math.min(20, Math.floor(text.length / 35) * 4));

    const fallback = NEED_INTENTS[NEED_INTENTS.length-1];
    return {
      kind:"need",
      id:best ? best.id : fallback.id,
      label:best ? best.label : fallback.label,
      summary:best ? best.summary : "Il problema è ancora ampio: serve capire quale processo vuoi cambiare prima di consigliare un marchio.",
      confidence:confidence,
      matchedKeywords:meaningfulMatches.reduce(function(sum,item){return sum+item.matchedKeywords.length;},0),
      matchedIntents:meaningfulMatches.slice(0,5).map(function(item){return {id:item.intent.id,label:item.intent.label,score:item.score};}),
      profile:profile,
      /* Kept only for backwards compatibility. Never used to force a brand. */
      preferredToolId:""
    };
  }


  function toArray(value) {

    if (Array.isArray(value)) {
      return value;
    }

    if (
      value === null ||
      value === undefined ||
      value === ""
    ) {
      return [];
    }

    return [value];
  }


  function uniqueArray(values) {

    return Array.from(
      new Set(
        toArray(values)
          .filter(Boolean)
      )
    );
  }


  function firstNumber(value) {

    if (typeof value === "number") {

      return Number.isFinite(value)
        ? value
        : null;
    }

    const match = String(
      value == null ? "" : value
    )
      .replace(",", ".")
      .match(
        /-?\d+(?:\.\d+)?/
      );

    return match
      ? Number(match[0])
      : null;
  }


  function normalizeScore(value, fallback) {

    const n = Number(value);

    if (!Number.isFinite(n)) {
      return fallback || 0;
    }

    return clamp(
      n,
      0,
      100
    );
  }


  function normalizeNeed(value) {

    if (
      value === null ||
      value === undefined ||
      value === ""
    ) {
      return 0;
    }

    const n = Number(value);

    if (!Number.isFinite(n)) {
      return 0;
    }

    if (
      n >= 0 &&
      n <= CONFIG.DEFAULT_NEED_SCALE
    ) {

      return clamp(
        n * 10,
        0,
        100
      );
    }

    return clamp(
      n,
      0,
      100
    );
  }


  function getString(value) {

    return String(
      value == null ? "" : value
    ).trim();
  }


  function getAnswer(
    answers,
    keys,
    fallback
  ) {

    const a = answers || {};

    for (
      let i = 0;
      i < keys.length;
      i++
    ) {

      const v =
        a[keys[i]];

      if (
        v !== undefined &&
        v !== null &&
        v !== ""
      ) {

        return v;
      }
    }

    return fallback;
  }


  /* =========================================================
     4. DATABASE
     ========================================================= */

  function normalizeTool(tool) {

    if (!tool) {
      return null;
    }

    const normalized =
      Object.assign(
        {},
        tool
      );


    normalized.id =
      getString(
        tool.id ||
        tool.slug ||
        tool.name
      );


    normalized.name =
      getString(
        tool.name ||
        tool.id ||
        "Strumento"
      );


    normalized.category =
      getString(
        tool.category
      );


    normalized.description =
      getString(
        tool.description
      );


    normalized.pricingUrl =
      tool.pricingUrl ||
      tool.pricing ||
      "";


    normalized.affiliateUrl =
      tool.affiliateUrl ||
      tool.affiliate ||
      "";


    normalized.url =
      tool.url ||
      tool.website ||
      "";


    normalized.needs = {};


    NEEDS.forEach(
      function (need) {

        normalized.needs[need] =
          normalizeNeed(
            tool.needs &&
            tool.needs[need]
          );
      }
    );


    normalized.team =
      uniqueArray(
        tool.team ||
        tool.teams ||
        tool.teamSize
      );


    normalized.tech =
      uniqueArray(
        tool.tech ||
        tool.technicalLevel ||
        tool.technology
      );


    normalized.automation =
      uniqueArray(
        tool.automation ||
        tool.automationLevel ||
        tool.automationSupport
      );


    normalized.integrations =
      uniqueArray(
        tool.integrations ||
        tool.integration
      );


    normalized.countries =
      uniqueArray(
        tool.countries ||
        tool.country ||
        tool.market
      );


    normalized.languages =
      uniqueArray(
        tool.languages ||
        tool.language
      );


    normalized.tags =
      uniqueArray(
        tool.tags ||
        tool.keywords ||
        tool.features
      );


    normalized.roles =
      tool.roles ||
      {};


    return normalized;
  }


  function getDatabase() {

    try {

      if (
        typeof window !== "undefined" &&
        Array.isArray(
          window.SOFTWARE_DATABASE
        )
      ) {

        return window.SOFTWARE_DATABASE
          .map(normalizeTool)
          .filter(Boolean);
      }


      if (
        typeof SOFTWARE_DATABASE !==
        "undefined" &&
        Array.isArray(
          SOFTWARE_DATABASE
        )
      ) {

        return SOFTWARE_DATABASE
          .map(normalizeTool)
          .filter(Boolean);
      }

    } catch (error) {

      return [];
    }


    return [];
  }


  function findToolByName(
    name,
    database
  ) {

    const wanted =
      normalizeText(name);


    if (!wanted) {
      return null;
    }


    return (
      database ||
      getDatabase()
    ).find(
      function (tool) {

        const haystack = [
          tool.id,
          tool.name
        ].map(normalizeText);


        return haystack.some(
          function (x) {

            return (
              x === wanted ||
              x.includes(wanted) ||
              wanted.includes(x)
            );
          }
        );
      }
    ) || null;
  }


  function toolMentionedInText(
    tool,
    text
  ) {

    const source =
      normalizeText(text);


    if (!source) {
      return false;
    }


    const variants = [
      tool &&
      tool.name,

      tool &&
      tool.id
    ]
      .filter(Boolean)
      .map(normalizeText);


    return variants.some(
      function (v) {

        return (
          v &&
          source.includes(v)
        );
      }
    );
  }


  /* =========================================================
     5. INTERPRETAZIONE RISPOSTE
     ========================================================= */

  function getRoleInputText(
    answers
  ) {

    return normalizeText(
      [

        getAnswer(
          answers,
          [
            "businessType",
            "activity",
            "type"
          ],
          ""
        ),

        getAnswer(
          answers,
          [
            "goals",
            "goal",
            "objective",
            "objectives"
          ],
          ""
        ),

        getAnswer(
          answers,
          [
            "painPoint",
            "pain",
            "problem",
            "problems"
          ],
          ""

        )

      ].join(" ")
    );
  }


  function textSignal(
    text,
    keywords,
    points,
    max
  ) {

    const source =
      normalizeText(text);


    let score = 0;


    (
      keywords || []
    ).forEach(
      function (keyword) {

        if (
          source.includes(
            normalizeText(
              keyword
            )
          )
        ) {

          score += points;
        }
      }
    );


    return clamp(
      score,
      0,
      max
    );
  }


  function interpretGoals(
    value
  ) {

    const text =
      normalizeText(value);


    const result = {};


    result.crm =
      textSignal(
        text,
        [
          "clienti",
          "cliente",
          "lead",
          "crm"
        ],
        18,
        80
      );


    result.automation =
      textSignal(
        text,
        [
          "automazione",
          "automatizzare",
          "automatico",
          "workflow"
        ],
        22,
        100
      );


    result.email =
      textSignal(
        text,
        [
          "email",
          "mail",
          "newsletter"
        ],
        22,
        100
      );


    result.followup =
      textSignal(
        text,
        [
          "follow up",
          "follow-up",
          "richiamare",
          "ricontattare"
        ],
        25,
        100
      );


    result.sales =
      textSignal(
        text,
        [
          "vendite",
          "vendita",
          "sales",
          "commerciale"
        ],
        25,
        100
      );


    result.quotes =
      textSignal(
        text,
        [
          "preventivo",
          "preventivi",
          "offerte",
          "quotazione"
        ],
        25,
        100
      );


    result.excel =
      textSignal(
        text,
        [
          "excel",
          "dati",
          "report",
          "dashboard",
          "tabelle",
          "numeri"
        ],
        18,
        100
      );


    result.marketing =
      textSignal(
        text,
        [
          "marketing",
          "ads",
          "advertising",
          "social",
          "seo",
          "content",
          "campagne"
        ],
        20,
        100
      );


    result.projects =
      textSignal(
        text,
        [
          "progetti",
          "project",
          "task",
          "commesse",
          "lavori",
          "scadenze"
        ],
        20,
        100
      );


    result.documents =
      textSignal(
        text,
        [
          "documenti",
          "pdf",
          "contratti",
          "contratto",
          "firma",
          "archivio"
        ],
        20,
        100
      );


    result.appointments =
      textSignal(
        text,
        [
          "appuntamenti",
          "prenotazioni",
          "booking",
          "agenda",
          "calendario",
          "meeting"
        ],
        24,
        100
      );


    result.ecommerce =
      textSignal(
        text,
        [
          "ecommerce",
          "e-commerce",
          "shop",
          "ordini",
          "carrello",
          "prodotti"
        ],
        24,
        100
      );


    result.ai =
      textSignal(
        text,
        [
          "ai",
          "intelligenza artificiale",
          "gpt",
          "ia"
        ],
        22,
        100
      );


    return result;
  }


  function interpretPainPoint(
    value
  ) {

    const text =
      normalizeText(value);


    const result = {};


    result.automation =
      textSignal(
        text,
        [
          "tempo",
          "ripetitivo",
          "ripetitive",
          "manuale",
          "manuali",
          "copia",
          "incolla"
        ],
        20,
        100
      );


    result.followup =
      textSignal(
        text,
        [
          "dimentico",
          "ricordarmi",
          "richiamare",
          "ricontattare",
          "follow up",
          "follow-up"
        ],
        25,
        100
      );


    result.quotes =
      textSignal(
        text,
        [
          "preventivi",
          "preventivo",
          "offerta",
          "offerte"
        ],
        24,
        100
      );


    result.email =
      textSignal(
        text,
        [
          "email",
          "mail",
          "rispondere",
          "posta"
        ],
        18,
        100
      );


    result.documents =
      textSignal(
        text,
        [
          "documenti",
          "pdf",
          "contratti",
          "contratto",
          "archivio",
          "firma"
        ],
        18,
        100
      );


    result.excel =
      textSignal(
        text,
        [
          "excel",
          "foglio",
          "tabelle",
          "dati",
          "report"
        ],
        20,
        100
      );


    result.appointments =
      textSignal(
        text,
        [
          "agenda",
          "appuntamenti",
          "prenotazioni",
          "calendario"
        ],
        22,
        100
      );


    result.crm =
      textSignal(
        text,
        [
          "clienti",
          "contatti",
          "lead",
          "anagrafiche"
        ],
        22,
        100
      );


    result.projects =
      textSignal(
        text,
        [
          "scadenze",
          "task",
          "commesse",
          "lavori",
          "progetti"
        ],
        20,
        100
      );


    return result;
  }


  /* =========================================================
     6. NEEDS PROFILE
     ========================================================= */

  function buildNeedsProfile(
    answers,
    aiProfile
  ) {

    const goals =
      interpretGoals(
        getAnswer(
          answers,
          [
            "goals",
            "goal",
            "objective",
            "objectives"
          ],
          ""
        )
      );


    const pain =
      interpretPainPoint(
        getAnswer(
          answers,
          [
            "painPoint",
            "pain",
            "problem",
            "problems"
          ],
          ""
        )
      );


    const profile = {};


    NEEDS.forEach(
      function (need) {

        const explicitAi =
          aiProfile &&
          aiProfile[need] != null
            ? Number(
                aiProfile[need]
              )
            : 0;


        const goalScore =
          Number(
            goals[need] ||
            0
          );


        const painScore =
          Number(
            pain[need] ||
            0
          );


        profile[need] =
          clamp(
            Math.max(
              explicitAi,
              goalScore,
              painScore
            ) +
            (
              goalScore +
              painScore
            ) * 0.18,

            0,
            100
          );
      }
    );


    const activity =
      normalizeText(
        getAnswer(
          answers,
          [
            "businessType",
            "activity",
            "type"
          ],
          ""
        )
      );


    if (
      activity.includes(
        "ecommerce"
      ) ||
      activity.includes(
        "e commerce"
      ) ||
      activity.includes(
        "negozio online"
      )
    ) {

      profile.ecommerce =
        Math.max(
          profile.ecommerce,
          85
        );
    }


    if (
      activity.includes(
        "agenzia"
      )
    ) {

      profile.projects =
        Math.max(
          profile.projects,
          65
        );
    }


    if (
      activity.includes(
        "ristorante"
      ) ||
      activity.includes(
        "locale"
      )
    ) {

      profile.appointments =
        Math.max(
          profile.appointments,
          55
        );
    }


    if (
      activity.includes(
        "startup"
      )
    ) {

      profile.automation =
        Math.max(
          profile.automation,
          60
        );

      profile.ai =
        Math.max(
          profile.ai,
          45
        );
    }


    return profile;
  }


  /* =========================================================
     7. ROLE DETECTION
     ========================================================= */

  function calculateRoleKeywordSignal(
    answers,
    role
  ) {

    return textSignal(
      getRoleInputText(
        answers
      ),
      role.keywords,
      8,
      24
    );
  }


  function detectDominantRole(
    answers,
    profile
  ) {

    let bestKey =
      "automation";


    let bestScore =
      -Infinity;


    Object.keys(
      PRIMARY_ROLES
    ).forEach(
      function (key) {

        const role =
          PRIMARY_ROLES[key];


        let needScore =
          0;


        Object.keys(
          role.needs
        ).forEach(
          function (need) {

            needScore +=
              Number(
                profile[need] ||
                0
              ) *
              Number(
                role.needs[need] ||
                0
              );
          }
        );


        const keywordSignal =
          calculateRoleKeywordSignal(
            answers,
            role
          );


        const score =
          needScore * 0.78 +
          keywordSignal;


        if (
          score >
          bestScore
        ) {

          bestScore =
            score;

          bestKey =
            key;
        }
      }
    );


    return {

      key:
        bestKey,

      label:
        PRIMARY_ROLES[
          bestKey
        ].label,

      score:
        round(
          clamp(
            bestScore,
            0,
            100
          ),
          1
        )
    };
  }


  /* =========================================================
     8. USER CONSTRAINTS
     ========================================================= */

  function normalizeTeamBucket(value) {
    const t = normalizeText(value);
    if (!t) return "";

    if (t.includes("solo") || t.includes("freelance") || t.includes("one person")) {
      return "solo";
    }
    if (t.includes("50+") || t.includes("51+") || t.includes("enterprise")) {
      return "51+";
    }

    const nums = t.match(/\d+/g) || [];
    if (nums.length >= 2) {
      const first = Number(nums[0]);
      const second = Number(nums[1]);
      if (first === 2 && second === 5) return "2–5";
      if (first === 6 && second === 20) return "6–20";
      if (first === 21 && second === 50) return "21–50";
    }

    return t;
  }


  function passesTeamFilter(tool, answers) {
    const rawTeam = getAnswer(answers, ["team", "teamSize"], "");
    if (!rawTeam || !tool.team.length) return true;

    const wanted = normalizeTeamBucket(rawTeam);
    const available = tool.team.map(normalizeTeamBucket).filter(Boolean);
    if (!available.length) return true;

    return available.includes(wanted);
  }

  function parseBudget(value) {
    const raw = String(value == null ? "" : value).trim();
    const text = normalizeText(raw).replace(/€/g, "").trim();

    if (!text || text === "non definito" || text === "da valutare" || text === "non indicato") {
      return { min: 0, max: Infinity, label: "" };
    }

    const nums = (text.match(/\d+(?:[.,]\d+)?/g) || [])
      .map(function(x) { return Number(x.replace(",", ".")); })
      .filter(Number.isFinite);

    if (!nums.length) {
      return { min: 0, max: Infinity, label: raw };
    }

    /* €0 means a strictly free option. It must not be confused with 10, 100 or 250. */
    if (nums.length === 1 && nums[0] === 0 && !/[1-9]/.test(text)) {
      return { min: 0, max: 0, label: raw };
    }

    if (text.includes("+")) {
      return { min: nums[0], max: Infinity, label: raw };
    }

    if (nums.length >= 2) {
      return { min: nums[0], max: nums[1], label: raw };
    }

    return { min: 0, max: nums[0], label: raw };
  }

  function getPriceEvidence(tool) {
    const priceType = normalizeText(tool && tool.priceType);
    const priceValue = normalizeText(tool && tool.price);
    const explicitlyFree = !!(tool && tool.free === true) ||
      ["free", "gratis", "gratuito", "gratuita", "piano gratuito"].includes(priceType) ||
      ["free", "gratis", "gratuito", "gratuita", "piano gratuito"].includes(priceValue);

    if (explicitlyFree) {
      return { known: true, free: true, monthlyCost: 0, source: "explicit-free" };
    }

    const fields = ["monthlyPrice", "startingPrice", "monthlyCost", "cost", "price"];
    const values = fields.map(function(key) { return tool && tool[key]; })
      .filter(function(value) {
        return (typeof value === "number" && Number.isFinite(value)) ||
          (typeof value === "string" && value.trim() && !/^https?:\/\//i.test(value.trim()));
      });

    const source = values.join(" ");
    const nums = (source.match(/\d+(?:[.,]\d+)?/g) || [])
      .map(function(x) { return Number(x.replace(",", ".")); })
      .filter(Number.isFinite);

    if (!nums.length) {
      return { known: false, free: false, monthlyCost: null, source: "" };
    }

    const cost = Math.min.apply(Math, nums);
    return { known: true, free: cost === 0, monthlyCost: cost, source: source };
  }


  function extractMonthlyCost(tool) {
    const evidence = getPriceEvidence(tool);
    return evidence.known ? evidence.monthlyCost : null;
  }

  function passesBudgetFilter(tool, answers) {
    const budget = parseBudget(getAnswer(answers, ["budget", "monthlyBudget"], ""));
    if (!budget.label) return true;

    const evidence = getPriceEvidence(tool);

    /* A zero budget is a hard requirement: unknown pricing is not evidence of a free plan. */
    if (budget.max === 0) {
      return evidence.known && evidence.monthlyCost === 0;
    }

    /* Unknown prices stay eligible for comparison, but receive a neutral score and a visible warning. */
    if (!evidence.known) return true;

    return evidence.monthlyCost <= budget.max;
  }

  function passesCountryLanguageFilter(
    tool,
    answers
  ) {

    const country =
      normalizeText(
        getAnswer(
          answers,
          [
            "country",
            "market",
            "paese"
          ],
          "italy"
        )
      );


    const language =
      normalizeText(
        getAnswer(
          answers,
          [
            "language",
            "lingua"
          ],
          "italiano"
        )
      );


    if (
      tool.countries.length
    ) {

      const countryOK =
        tool.countries.some(
          function (x) {

            const n =
              normalizeText(
                x
              );


            return (
              n.includes(
                country
              ) ||
              (
                country.includes(
                  "ital"
                ) &&
                (
                  n.includes(
                    "ital"
                  ) ||
                  n.includes(
                    "europa"
                  ) ||
                  n.includes(
                    "europe"
                  )
                )
              )
            );
          }
        );


      if (
        !countryOK
      ) {

        return false;
      }
    }


    if (
      tool.languages.length
    ) {

      const languageOK =
        tool.languages.some(
          function (x) {

            const n =
              normalizeText(
                x
              );


            return (
              n.includes(
                language
              ) ||
              (
                language.includes(
                  "ital"
                ) &&
                (
                  n.includes(
                    "ital"
                  ) ||
                  n.includes(
                    "multi"
                  )
                )
              )
            );
          }
        );


      if (
        !languageOK
      ) {

        return false;
      }
    }


    return true;
  }


  function getExcludedTools(
    answers
  ) {

    const values =
      [];


    values.push.apply(
      values,
      toArray(
        answers &&
        answers.excludedTools
      )
    );


    values.push.apply(
      values,
      toArray(
        answers &&
        answers.doNotChange
      )
    );


    values.push.apply(
      values,
      toArray(
        answers &&
        answers.doNotUse
      )
    );


    return values
      .map(
        getString
      )
      .filter(Boolean);
  }


  function getExistingTools(
    answers
  ) {

    return uniqueArray(
      (
        answers &&
        (
          answers.existingTools ||
          answers.currentTools
        )
      ) || []
    );
  }


  function getPreservedTools(
    answers
  ) {

    return uniqueArray(
      (
        answers &&
        (
          answers.doNotChange ||
          answers.keepTools ||
          answers.toolsToKeep
        )
      ) || []
    );
  }


  function isExcluded(
    tool,
    answers
  ) {

    return getExcludedTools(
      answers
    ).some(
      function (name) {

        return toolMentionedInText(
          tool,
          name
        );
      }
    );
  }


  function passesHardFilters(
    tool,
    answers,
    profile
  ) {

    const reasons =
      [];


    if (
      isExcluded(
        tool,
        answers
      )
    ) {

      reasons.push(
        "Escluso esplicitamente dall'utente."
      );
    }


    if (
      !passesTeamFilter(
        tool,
        answers
      )
    ) {

      reasons.push(
        "Non adatto alla dimensione del team indicata."
      );
    }


    if (!passesBudgetFilter(tool, answers)) {
      const budget = parseBudget(getAnswer(answers, ["budget", "monthlyBudget"], ""));
      const evidence = getPriceEvidence(tool);
      reasons.push(
        budget.max === 0 && !evidence.known
          ? "Prezzo non verificato: non posso confermare che esista un piano gratuito adeguato."
          : "Costo superiore al budget indicato."
      );
    }


    if (
      !passesCountryLanguageFilter(
        tool,
        answers
      )
    ) {

      reasons.push(
        "Non rispetta i requisiti di paese o lingua."
      );
    }


    const relevance =
      calculateWeightedNeedsCoverage(
        tool,
        profile
      );


    const hasStrongNeed =
      NEEDS.some(
        function (need) {

          return Number(
            profile[need] ||
            0
          ) >= 50;
        }
      );


    if (
      relevance < 12 &&
      hasStrongNeed
    ) {

      reasons.push(
        "Rilevanza troppo bassa rispetto ai bisogni."
      );
    }


    return {
      passed:
        reasons.length === 0,

      reasons:
        reasons
    };
  }


  /* =========================================================
     9. SCORING
     ========================================================= */

  function calculateWeightedNeedsCoverage(
    tool,
    profile
  ) {

    let numerator =
      0;

    let denominator =
      0;


    NEEDS.forEach(
      function (need) {

        const needWeight =
          clamp(
            Number(
              profile[need] ||
              0
            ),
            0,
            100
          );


        if (
          needWeight <= 0
        ) {

          return;
        }


        numerator +=
          needWeight *
          (
            Number(
              tool.needs[need] ||
              0
            ) / 100
          );


        denominator +=
          needWeight;
      }
    );


    if (
      !denominator
    ) {

      return 50;
    }


    return clamp(
      (
        numerator /
        denominator
      ) * 100,
      0,
      100
    );
  }


  function functionalityScore(
    tool,
    profile
  ) {

    const activeNeeds =
      NEEDS.filter(
        function (need) {

          return Number(
            profile[need] ||
            0
          ) >= 40;
        }
      );


    if (
      !activeNeeds.length
    ) {

      return 60;
    }


    let strongMatches =
      0;


    activeNeeds.forEach(
      function (need) {

        if (
          Number(
            tool.needs[need] ||
            0
          ) >=
          Number(
            profile[need] ||
            0
          )
        ) {

          strongMatches++;
        }
      }
    );


    const bonus =
      (
        strongMatches /
        activeNeeds.length
      ) * 15;


    return clamp(
      calculateWeightedNeedsCoverage(
        tool,
        profile
      ) * 0.85 +
      bonus,

      0,
      100
    );
  }


  function scoreByLabels(
    values,
    wanted
  ) {

    const actual =
      toArray(
        values
      )
        .map(
          normalizeText
        )
        .filter(Boolean);


    if (
      !actual.length ||
      !wanted
    ) {

      return 70;
    }


    const w =
      normalizeText(
        wanted
      );


    if (
      actual.some(
        function (x) {

          return (
            x === w ||
            x.includes(w) ||
            w.includes(x)
          );
        }
      )
    ) {

      return 100;
    }


    if (
      actual.some(
        function (x) {

          return (
            x.includes(
              "medium"
            ) ||
            x.includes(
              "medio"
            ) ||
            x.includes(
              "advanced"
            ) ||
            x.includes(
              "avanzato"
            )
          );
        }
      )
    ) {

      return 75;
    }


    return 55;
  }


  function budgetScore(tool, answers) {
    const budget = parseBudget(getAnswer(answers, ["budget", "monthlyBudget"], ""));
    if (!budget.label) return 75;

    const evidence = getPriceEvidence(tool);
    if (!evidence.known) return budget.max === 0 ? 0 : 55;
    if (budget.max === 0) return evidence.monthlyCost === 0 ? 100 : 0;

    const cost = evidence.monthlyCost;
    if (cost <= budget.max * 0.5) return 100;
    if (cost <= budget.max) return 92;
    if (cost <= budget.max * 1.25) return 45;
    return 10;
  }

  function integrationMatchScore(
    tool,
    answers
  ) {

    const requested =
      uniqueArray(
        answers &&
        (
          answers.integrations ||
          answers.integration ||
          answers.existingIntegrations
        )
      );


    if (
      !requested.length
    ) {

      return 70;
    }


    const available =
      tool.integrations
        .map(
          normalizeText
        );


    if (
      !available.length
    ) {

      return 55;
    }


    let hits =
      0;


    requested.forEach(
      function (x) {

        const wanted =
          normalizeText(
            x
          );


        if (
          available.some(
            function (a) {

              return (
                a === wanted ||
                a.includes(wanted) ||
                wanted.includes(a)
              );
            }
          )
        ) {

          hits++;
        }
      }
    );


    return clamp(
      55 +
      (
        hits /
        requested.length
      ) * 45,

      0,
      100
    );
  }


  function simplicityScore(
    tool,
    answers
  ) {

    const tech =
      normalizeText(
        getAnswer(
          answers,
          [
            "tech",
            "techLevel",
            "technicalLevel"
          ],
          ""
        )
      );


    const automation =
      normalizeText(
        getAnswer(
          answers,
          [
            "automation",
            "automationLevel"
          ],
          ""
        )
      );


    let score = 75;

    /* With no declared skill level, prefer products a non-specialist can start using. */
    if (!tech) {
      const supported = (tool.tech || []).map(normalizeText);
      const hasBase = supported.some(function(value) {
        return value.includes("base") || value.includes("beginner");
      });
      const advancedOnly = supported.length > 0 && !hasBase &&
        supported.every(function(value) {
          return value.includes("avanzato") || value.includes("advanced");
        });
      if (hasBase) score += 8;
      else if (advancedOnly) score -= 10;
    }

    if (
      tech.includes(
        "base"
      )
    ) {

      score +=
        scoreByLabels(
          tool.tech,
          "Base"
        ) - 70;
    }


    if (
      tech.includes(
        "medio"
      )
    ) {

      score +=
        scoreByLabels(
          tool.tech,
          "Medio"
        ) - 70;
    }


    if (
      tech.includes(
        "avanzato"
      )
    ) {

      score +=
        scoreByLabels(
          tool.tech,
          "Avanzato"
        ) - 70;
    }


    if (automation.includes("semplice")) {
      score += scoreByLabels(tool.automation, "Semplice") - 70;
    } else if (automation.includes("smart")) {
      score += scoreByLabels(tool.automation, "Smart") - 70;
    } else if (automation.includes("ai")) {
      score += scoreByLabels(tool.automation, "AI Mode") - 70;
    }


    return clamp(
      score,
      0,
      100
    );
  }


  function teamScore(
    tool,
    team
  ) {

    if (
      !team ||
      !tool.team.length
    ) {

      return 75;
    }


    return passesTeamFilter(
      tool,
      {
        team: team
      }
    )
      ? 100
      : 35;
  }


  function countryLanguageScore(
    tool,
    answers
  ) {

    return passesCountryLanguageFilter(
      tool,
      answers
    )
      ? 100
      : 20;
  }


  function scalabilityScore(tool, answers) {
    const team = getAnswer(answers, ["team", "teamSize"], "");
    const bucket = normalizeTeamBucket(team);
    if (!bucket) return 75;
    if (bucket === "51+") {
      return passesTeamFilter(tool, { team: team }) ? 100 : 35;
    }
    if (bucket === "21–50") return scoreByLabels(tool.team, "21–50");
    return 75;
  }

  function automationScore(
    tool,
    level
  ) {

    const value =
      normalizeText(
        level
      );


    if (
      !value ||
      !tool.automation.length
    ) {

      return 75;
    }


    if (value.includes("semplice")) return scoreByLabels(tool.automation, "Semplice");
    if (value.includes("smart")) return scoreByLabels(tool.automation, "Smart");
    if (value.includes("ai")) return scoreByLabels(tool.automation, "AI Mode");
    if (value.includes("avanzato")) return scoreByLabels(tool.automation, "AI Mode");


    return 75;
  }


  /* =========================================================
     10. ECOSYSTEM BONUSES
     ========================================================= */

  function calculateExistingToolBonus(
    tool,
    answers
  ) {

    const existing =
      getExistingTools(
        answers
      );


    if (
      !existing.length
    ) {

      return 0;
    }


    if (
      existing.some(
        function (x) {

          return toolMentionedInText(
            tool,
            x
          );
        }
      )
    ) {

      return CONFIG.EXISTING_TOOL_MAX_BONUS;
    }


    return 0;
  }


  function calculatePreserveBonus(
    tool,
    answers
  ) {

    const preserved =
      getPreservedTools(
        answers
      );


    if (
      !preserved.length
    ) {

      return 0;
    }


    if (
      preserved.some(
        function (x) {

          return toolMentionedInText(
            tool,
            x
          );
        }
      )
    ) {

      return CONFIG.PRESERVE_TOOL_MAX_BONUS;
    }


    return 0;
  }


  function calculateIntegrationBonus(
    tool,
    answers
  ) {

    const score =
      integrationMatchScore(
        tool,
        answers
      );


    return Math.round(
      (
        score /
        100
      ) *
      CONFIG.INTEGRATION_MAX_BONUS
    );
  }


  /* =========================================================
     11. TOOL COMPATIBILITY
     ========================================================= */

  function toolCompatibility(
    tool,
    answers,
    profile
  ) {

    const components = {

      needs:
        calculateWeightedNeedsCoverage(
          tool,
          profile
        ),

      functionality:
        functionalityScore(
          tool,
          profile
        ),

      budget:
        budgetScore(
          tool,
          answers
        ),

      integrations:
        integrationMatchScore(
          tool,
          answers
        ),

      simplicity:
        simplicityScore(
          tool,
          answers
        ),

      team:
        teamScore(
          tool,
          getAnswer(
            answers,
            [
              "team",
              "teamSize"
            ],
            ""
          )
        ),

      countryLanguage:
        countryLanguageScore(
          tool,
          answers
        ),

      scalability:
        scalabilityScore(
          tool,
          answers
        )
    };


    const W =
      CONFIG.WEIGHTS;


    const totalWeight =
      Object.keys(
        W
      ).reduce(
        function (
          sum,
          key
        ) {

          return (
            sum +
            W[key]
          );
        },
        0
      );


    let score =
      0;


    Object.keys(
      W
    ).forEach(
      function (key) {

        score +=
          components[key] *
          W[key];
      }
    );


    score /=
      totalWeight;


    score +=
      calculateExistingToolBonus(
        tool,
        answers
      );


    score +=
      calculatePreserveBonus(
        tool,
        answers
      );


    score +=
      calculateIntegrationBonus(
        tool,
        answers
      ) * 0.35;


    return clamp(
      round(
        score,
        1
      ),
      0,
      100
    );
  }


  /* =========================================================
     12. PRIMARY ROLE FIT
     ========================================================= */

  function calculatePrimaryRoleFit(
    tool,
    role
  ) {

    if (!role) {
      return 50;
    }


    const def =
      PRIMARY_ROLES[
        role.key
      ] ||
      role;


    if (
      !def ||
      !def.needs
    ) {

      return 50;
    }


    let weighted =
      0;


    let total =
      0;


    Object.keys(
      def.needs
    ).forEach(
      function (need) {

        const wanted =
          Number(
            def.needs[need] ||
            0
          );


        if (
          !wanted
        ) {

          return;
        }


        weighted +=
          (
            Number(
              tool.needs[need] ||
              0
            ) / 100
          ) *
          wanted;


        total +=
          wanted;
      }
    );


    let fit =
      total
        ? (
            weighted /
            total
          ) * 100
        : 50;


    /* A specialist workflow should beat a general suite with many unrelated features. */
    const category = normalizeText(tool.category || "");

    if (role.key === "automation") {
      const isSpecialist = /automation|automazione|workflow|integration/.test(category);
      const isBroadBusinessSuite = /crm|enterprise|marketing/.test(category);
      if (isSpecialist) fit += 14;
      else if (isBroadBusinessSuite) fit -= 14;
    } else if (role.key === "quotes") {
      if (/documents|documenti|quotes|preventivi|signature|signatures/.test(category)) fit += 16;
      else if (/crm|enterprise/.test(category)) fit -= 8;
    } else if (role.key === "documents") {
      if (/documents|documenti|storage|productivity|workspace|pdf/.test(category)) fit += 12;
      else if (/automation/.test(category)) fit -= 10;
    } else if (role.key === "seo") {
      if (/seo/.test(category)) fit += 16;
      else if (/email marketing|crm|e-commerce/.test(category)) fit -= 8;
    } else if (role.key === "social") {
      if (/design|social|content|creator/.test(category)) fit += 14;
      else if (/email marketing|crm|seo/.test(category)) fit -= 10;
    }

    if (
      tool.roles &&
      typeof tool.roles ===
      "object"
    ) {

      const explicit =
        tool.roles[
          role.key
        ] != null

          ? tool.roles[
              role.key
            ]

          : (
              tool.roles[
                role.label
              ] != null

                ? tool.roles[
                    role.label
                  ]

                : null
            );


      if (
        explicit != null
      ) {

        fit =
          fit * 0.65 +
          normalizeScore(
            explicit,
            50
          ) * 0.35;
      }
    }


    return clamp(
      fit,
      0,
      100
    );
  }


  function strategicRoleFit(tool, role, answers) {
    let fit = calculatePrimaryRoleFit(tool, role);
    const category = normalizeText(tool && tool.category || "");
    const team = getAnswer(answers, ["team", "teamSize"], "");

    /* Enterprise suites are strong when the organisation asks for them.
       When team size is unknown, avoid making them the default for a small operator. */
    if (role && role.key === "crmSales") {
      const supportedTeams = (tool.team || []).map(normalizeTeamBucket);
      if (!team && !supportedTeams.includes("solo")) {
        /* Do not assume a two-person sales team when the user has not told us. */
        fit -= 7;
      }
      if (!team && category.includes("enterprise")) {
        fit -= 16;
      } else if (category.includes("enterprise") && ["2–5","6–20"].includes(normalizeTeamBucket(team))) {
        fit -= 9;
      } else if (category.includes("enterprise") && normalizeTeamBucket(team) === "21–50") {
        fit -= 4;
      }
    }

    return clamp(fit, 0, 100);
  }


  function choosePrimary(
    rankedTools,
    dominantRole,
    answers
  ) {

    if (
      !rankedTools.length
    ) {

      return null;
    }


    let best =
      rankedTools[0];


    let bestScore =
      -Infinity;


    rankedTools.forEach(
      function (tool) {

        const selectionScore =
          Number(tool.compatibility || 0) * 0.70 +
          strategicRoleFit(tool, dominantRole, answers) * 0.30;


        if (
          selectionScore >
          bestScore
        ) {

          bestScore =
            selectionScore;

          best =
            tool;
        }
      }
    );


    return best;
  }


  /* =========================================================
     13. RANKING
     ========================================================= */

  function rankTools(
    answers,
    profile,
    options
  ) {

    const opts =
      options ||
      {};


    const database =
      getDatabase();


    const dominantRole =
      detectDominantRole(
        answers,
        profile
      );


    return database

      .map(
        function (tool) {

          const filter =
            passesHardFilters(
              tool,
              answers,
              profile
            );


          const compatibility =
            toolCompatibility(
              tool,
              answers,
              profile
            );


          const business =
            calculateBusinessScore(
              tool
            );


          const roleFit =
            strategicRoleFit(
              tool,
              dominantRole,
              answers
            );

          const priceEvidence = getPriceEvidence(tool);

          const item =
            Object.assign(
              {},
              tool,
              {

                compatibility:
                  round(
                    compatibility,
                    1
                  ),

                businessScore:
                  business.total == null
                    ? null
                    : round(business.total, 1),

                business:
                  business,

                primaryRoleFit:
                  round(
                    roleFit,
                    1
                  ),

                filterPassed:
                  filter.passed,

                filterReasons:
                  filter.reasons,

                needsCoverage:
                  round(
                    calculateWeightedNeedsCoverage(
                      tool,
                      profile
                    ),
                    1
                  ),

                functionalityScore:
                  round(
                    functionalityScore(
                      tool,
                      profile
                    ),
                    1
                  ),

                budgetScore:
                  round(
                    budgetScore(
                      tool,
                      answers
                    ),
                    1
                  ),

                integrationScore:
                  round(
                    integrationMatchScore(
                      tool,
                      answers
                    ),
                    1
                  ),

                simplicityScore:
                  round(
                    simplicityScore(
                      tool,
                      answers
                    ),
                    1
                  ),

                existingToolBonus:
                  calculateExistingToolBonus(
                    tool,
                    answers
                  ),

                preserveToolBonus:
                  calculatePreserveBonus(
                    tool,
                    answers
                  ),

                budgetPriceVerified:
                  priceEvidence.known,

                budgetPriceMonthly:
                  priceEvidence.monthlyCost,

                budgetFreeVerified:
                  priceEvidence.known && priceEvidence.monthlyCost === 0
              }
            );


          item.rankingScore =
            round(
              Number(
                item.compatibility ||
                0
              ) * 0.70 +

              Number(
                item.primaryRoleFit ||
                0
              ) * 0.30,

              1
            );


          return item;
        }
      )

      .filter(
        function (tool) {

          return (
            opts.includeFiltered ||
            tool.filterPassed
          );
        }
      )

      .sort(
        function (a, b) {

          if (
            b.rankingScore !==
            a.rankingScore
          ) {

            return (
              b.rankingScore -
              a.rankingScore
            );
          }


          return (
            b.compatibility -
            a.compatibility
          );
        }
      );
  }


  /* =========================================================
     14. STACK HELPERS
     ========================================================= */

  function getCoveredNeeds(
    tool
  ) {

    const result =
      {};


    NEEDS.forEach(
      function (need) {

        result[need] =
          normalizeScore(
            tool &&
            tool.needs &&
            tool.needs[need],
            0
          );
      }
    );


    return result;
  }


  function calculateCoverage(
    stack,
    profile
  ) {

    const tools =
      Array.isArray(
        stack
      )

        ? stack

        : [];


    const coverage =
      {};


    NEEDS.forEach(
      function (need) {

        coverage[need] =
          tools.reduce(
            function (
              max,
              tool
            ) {

              return Math.max(
                max,
                Number(
                  tool.needs &&
                  tool.needs[need] ||
                  0
                )
              );
            },
            0
          );
      }
    );


    return coverage;
  }


  function getPrimaryGaps(
    primary,
    profile
  ) {

    const gaps =
      {};


    NEEDS.forEach(
      function (need) {

        const required =
          Number(
            profile[need] ||
            0
          );


        const covered =
          Number(
            primary &&
            primary.needs &&
            primary.needs[need] ||
            0
          );


        gaps[need] =
          Math.max(
            0,
            required -
            covered
          );
      }
    );


    return gaps;
  }


  function calculateStackGapImprovement(
    tool,
    stack,
    profile
  ) {

    const before =
      calculateCoverage(
        stack,
        profile
      );


    let improvement =
      0;


    NEEDS.forEach(
      function (need) {

        const required =
          Number(
            profile[need] ||
            0
          );


        const current =
          Number(
            before[need] ||
            0
          );


        const next =
          Number(
            tool.needs[need] ||
            0
          );


        improvement +=
          Math.max(
            0,
            Math.min(
              required,
              next
            ) -
            Math.min(
              required,
              current
            )
          );
      }
    );


    return (
      improvement /
      NEEDS.length
    );
  }


  function calculateComplementaryCapability(
    tool,
    profile,
    stack
  ) {

    const coverage =
      calculateCoverage(
        stack,
        profile
      );


    let score =
      0;


    NEEDS.forEach(
      function (need) {

        const gap =
          Math.max(
            0,
            Number(
              profile[need] ||
              0
            ) -
            Number(
              coverage[need] ||
              0
            )
          );


        const cap =
          Number(
            tool.needs[need] ||
            0
          );


        if (
          gap > 0
        ) {

          score +=
            Math.min(
              gap,
              cap
            );
        }
      }
    );


    return clamp(
      score * 1.5,
      0,
      100
    );
  }


  function calculateRedundancy(
    a,
    b
  ) {

    if (
      !a ||
      !b
    ) {

      return 0;
    }


    let overlap =
      0;


    NEEDS.forEach(
      function (need) {

        overlap +=
          Math.min(
            Number(
              a.needs[need] ||
              0
            ),

            Number(
              b.needs[need] ||
              0
            )
          );
      }
    );


    let penalty =
      overlap /
      NEEDS.length;


    if (
      a.category &&
      b.category &&
      normalizeText(
        a.category
      ) ===
      normalizeText(
        b.category
      )
    ) {

      penalty +=
        CONFIG.CATEGORY_REDUNDANCY_PENALTY;


      if (
        overlap /
        NEEDS.length >
        45
      ) {

        penalty +=
          CONFIG.STRONG_CATEGORY_REDUNDANCY_PENALTY;
      }
    }


    return clamp(
      round(
        penalty,
        1
      ),
      0,
      CONFIG.MAX_REDUNDANCY_PENALTY
    );
  }


  function calculateStackGap(
    stack,
    profile
  ) {

    const coverage =
      calculateCoverage(
        stack,
        profile
      );


    return NEEDS

      .map(
        function (need) {

          return {

            need:
              need,

            label:
              NEED_LABELS[
                need
              ],

            gap:
              Math.max(
                0,
                Number(
                  profile[need] ||
                  0
                ) -
                Number(
                  coverage[need] ||
                  0
                )
              )
          };
        }
      )

      .filter(
        function (item) {

          return (
            item.gap >=
            CONFIG.MIN_PRIMARY_GAP
          );
        }
      )

      .sort(
        function (a, b) {

          return (
            b.gap -
            a.gap
          );
        }
      );
  }


  /* =========================================================
     15. BUILD STACK
     ========================================================= */

  function buildStack(
    rankedTools,
    answers,
    profile,
    dominantRole
  ) {

    const candidates =
      Array.isArray(
        rankedTools
      )

        ? rankedTools.slice()

        : [];


    if (
      !candidates.length
    ) {

      return [];
    }


    const primary =
      choosePrimary(
        candidates,
        dominantRole,
        answers
      );


    if (!primary) {
      return [];
    }


    const stack =
      [primary];


    const remaining =
      candidates.filter(
        function (tool) {

          return (
            tool.id !==
            primary.id
          );
        }
      );


    while (
      stack.length <
      CONFIG.MAX_STACK_TOOLS
    ) {

      let best =
        null;


      let bestScore =
        -Infinity;


      const gaps =
        calculateStackGap(
          stack,
          profile
        );


      remaining.forEach(
        function (tool) {

          if (
            !passesTeamFilter(
              tool,
              answers
            )
          ) {

            return;
          }


          if (
            !passesBudgetFilter(
              tool,
              answers
            )
          ) {

            return;
          }


          const redundancy =
            stack.reduce(
              function (
                sum,
                selected
              ) {

                return (
                  sum +
                  calculateRedundancy(
                    tool,
                    selected
                  )
                );
              },
              0
            );


          const improvement =
            calculateStackGapImprovement(
              tool,
              stack,
              profile
            );


          const capability =
            calculateComplementaryCapability(
              tool,
              profile,
              stack
            );


          const coverageNeed =
            gaps.length
              ? gaps[0].need
              : null;


          const focusBonus =
            coverageNeed
              ? Number(
                  tool.needs[
                    coverageNeed
                  ] ||
                  0
                ) * 0.25

              : 0;


          const score =

            improvement * 2.3 +

            capability * 0.45 +

            Number(
              tool.compatibility ||
              0
            ) * 0.25 +

            focusBonus -

            redundancy * 0.8;


          if (
            improvement >=
              CONFIG.MIN_GAP_IMPROVEMENT &&

            capability >=
              CONFIG.MIN_COMPLEMENTARY_CAPABILITY &&

            score >
              bestScore
          ) {

            bestScore =
              score;

            best =
              tool;
          }
        }
      );


      if (!best) {
        break;
      }


      stack.push(
        best
      );


      const index =
        remaining.findIndex(
          function (tool) {

            return (
              tool.id ===
              best.id
            );
          }
        );


      if (
        index >= 0
      ) {

        remaining.splice(
          index,
          1
        );
      }
    }


    return stack;
  }


  /* =========================================================
     16. MISSING NEEDS
     ========================================================= */

  function getMissingNeeds(
    profile,
    stack
  ) {

    const coverage =
      calculateCoverage(
        stack,
        profile
      );


    return NEEDS

      .map(
        function (need) {

          return {

            need:
              need,

            label:
              NEED_LABELS[
                need
              ],

            required:
              round(
                Number(
                  profile[need] ||
                  0
                ),
                1
              ),

            covered:
              round(
                Number(
                  coverage[need] ||
                  0
                ),
                1
              ),

            gap:
              round(
                Math.max(
                  0,
                  Number(
                    profile[need] ||
                    0
                  ) -
                  Number(
                    coverage[need] ||
                    0
                  )
                ),
                1
              )
          };
        }
      )

      .filter(
        function (item) {

          return (
            item.gap >=
            15
          );
        }
      )

      .sort(
        function (a, b) {

          return (
            b.gap -
            a.gap
          );
        }
      );
  }


  /* =========================================================
     17. EXPLANATIONS
     ========================================================= */

  function explainStack(
    stack,
    profile
  ) {

    return (
      stack || []
    ).map(
      function (
        tool,
        index
      ) {

        const covered =
          NEEDS

            .filter(
              function (need) {

                return (

                  Number(
                    profile[need] ||
                    0
                  ) >= 40 &&

                  Number(
                    tool.needs[need] ||
                    0
                  ) >=
                  Number(
                    profile[need] ||
                    0
                  ) * 0.65

                );
              }
            )

            .map(
              function (need) {

                return (
                  NEED_LABELS[
                    need
                  ]
                );
              }
            );


        return {

          tool:
            tool.name,

          role:
            index === 0
              ? "primary"
              : "complementary",

          why:
            covered.length

              ? (
                  "Copre soprattutto: " +
                  covered
                    .slice(
                      0,
                      4
                    )
                    .join(
                      ", "
                    ) +
                  "."
                )

              : "Aggiunge capacità complementari al sistema.",

          strengths:
            covered.slice(
              0,
              6
            )
        };
      }
    );
  }


  /* =========================================================
     18. AUTOMATION IDEAS
     ========================================================= */

  function automationIdeas(
    answers,
    profile,
    stack
  ) {

    const ideas =
      [];


    const text =
      getRoleInputText(
        answers
      );


    const p =
      profile ||
      {};


    const primary =
      stack &&
      stack[0]

        ? stack[0].name

        : "il tuo sistema";


    if (
      p.email >= 45 ||
      normalizeText(
        text
      ).includes(
        "email"
      )
    ) {

      ideas.push({

        title:
          "Email automatiche",

        description:
          "Classifica le richieste, prepara risposte e crea follow-up dal contesto del cliente."
      });
    }


    if (
      p.followup >= 45
    ) {

      ideas.push({

        title:
          "Follow-up automatici",

        description:
          "Trasforma richieste e preventivi in promemoria e sequenze di ricontatto."
      });
    }


    if (
      p.quotes >= 45
    ) {

      ideas.push({

        title:
          "Preventivo → processo",

        description:
          "Quando nasce una richiesta, crea il flusso operativo e le attività successive."
      });
    }


    if (
      p.excel >= 45
    ) {

      ideas.push({

        title:
          "Dati → dashboard",

        description:
          "Porta i dati ricorrenti in un flusso strutturato invece di lavorare manualmente sui fogli."
      });
    }


    if (
      p.documents >= 45
    ) {

      ideas.push({

        title:
          "Documenti automatici",

        description:
          "Genera, archivia e collega automaticamente documenti e PDF alle attività."
      });
    }


    if (
      p.appointments >= 45
    ) {

      ideas.push({

        title:
          "Prenotazione → agenda",

        description:
          "Collega prenotazioni, calendario, conferme e promemoria in un unico flusso."
      });
    }


    if (
      p.ai >= 45
    ) {

      ideas.push({

        title:
          "AI nel workflow",

        description:
          "Usa l’AI per riassumere, classificare, estrarre informazioni e preparare il prossimo passo."
      });
    }


    if (
      !ideas.length
    ) {

      ideas.push({

        title:
          "Workflow operativo",

        description:
          "Collega " +
          primary +
          " alle attività ripetitive che oggi richiedono passaggi manuali."
      });
    }


    return ideas.slice(
      0,
      6
    );
  }


  /* =========================================================
     19. VALUE ESTIMATE
     ========================================================= */

  function estimateValue(
    answers
  ) {

    const hours =
      firstNumber(
        getAnswer(
          answers,
          [
            "hours",
            "hoursPerWeek",
            "ore"
          ],
          0
        )
      ) || 0;


    const hourlyValue =
      firstNumber(
        getAnswer(
          answers,
          [
            "hourValue",
            "hourlyValue",
            "valoreOra"
          ],
          0
        )
      ) || 0;


    const weekly =
      hours *
      hourlyValue;


    const monthly =
      weekly *
      4.33;


    return {

      hoursPerWeek:
        round(
          hours,
          1
        ),

      hourlyValue:
        round(
          hourlyValue,
          2
        ),

      weeklyValue:
        round(
          weekly,
          2
        ),

      monthlyValue:
        round(
          monthly,
          2
        ),

      annualValue:
        round(
          monthly * 12,
          2
        )
    };
  }


  /* =========================================================
     20. BUSINESS SCORE
     ========================================================= */

  function valueFromTool(
    tool,
    keys,
    fallback
  ) {

    for (
      let i = 0;
      i < keys.length;
      i++
    ) {

      if (
        tool &&
        tool[keys[i]] != null
      ) {

        return tool[
          keys[i]
        ];
      }
    }


    return fallback;
  }


  function calculateBusinessScore(tool) {
    /*
      Internal partner economics are evaluated separately from customer fit.
      Registry facts are used only where published; unknown conversion, price,
      market and product-reliability data remain unknown.
    */
    const registry = typeof window !== "undefined"
      ? (window.ProjectXAffiliateRegistry || {})
      : {};
    const program = registry[String(tool && tool.id || "")] || null;
    const aliases = {
      commission:["commission","affiliateCommission","commissionScore"],
      recurring:["recurring","recurringScore","recurringCommission"],
      conversion:["conversion","conversionScore"],
      productPrice:["productPrice","productPriceScore"],
      attribution:["attribution","attributionScore"],
      marketSize:["marketSize","marketSizeScore"],
      reliability:["reliability","reliabilityScore"]
    };
    const weights = CONFIG.BUSINESS_WEIGHTS;
    const components = {};
    const missing = [];
    let observedWeight = 0;
    let weightedTotal = 0;
    let totalWeight = 0;

    function explicitValue(key) {
      return valueFromTool(tool, aliases[key], null);
    }
    function publishedCommissionScore() {
      if (!program || !program.commissionLabel) return null;
      const label = String(program.commissionLabel);
      /* An "up to" headline is not a base rate; do not score it optimistically. */
      if (/fino\\s+a/i.test(label) && !/base/i.test(label)) return null;
      const match = label.match(/\d+(?:[.,]\d+)?\s*%/);
      if (!match) return null;
      const value = Number(match[0].replace("%","").replace(",","."));
      return Number.isFinite(value) && value >= 0 ? Math.min(100, value) : null;
    }
    function registryValue(key) {
      if (!program) return null;
      if (key === "commission") return publishedCommissionScore();
      if (key === "recurring" && typeof program.recurring === "boolean") {
        return program.recurring ? 100 : 35;
      }
      if (key === "attribution" && Number.isFinite(Number(program.cookieDays)) && program.cookieDays !== null) {
        return Math.min(100, Math.max(0, Number(program.cookieDays) / 180 * 100));
      }
      return null;
    }

    Object.keys(weights).forEach(function(key) {
      totalWeight += weights[key];
      const direct = explicitValue(key);
      const value = direct === null || direct === undefined || direct === ""
        ? registryValue(key)
        : direct;
      if (value === null || value === undefined || value === "") {
        missing.push(key);
        return;
      }
      const score = normalizeScore(value, 0);
      components[key] = score;
      observedWeight += weights[key];
      weightedTotal += score * weights[key];
    });

    const coverage = totalWeight ? Math.round((observedWeight / totalWeight) * 100) : 0;
    const dataReady = observedWeight === totalWeight;
    return {
      /* Do not publish a numeric score while any weighted input is missing. */
      total: dataReady ? weightedTotal / totalWeight : null,
      components: components,
      evaluatedComponents: Object.keys(components),
      missingComponents: missing,
      dataCoverage: coverage,
      dataReady: dataReady,
      status: observedWeight === 0 ? "not_evaluated" : dataReady ? "complete" : "partial",
      partnerProgram: program ? {
        verified: Boolean(program.verified),
        commissionLabel: program.commissionLabel || "",
        recurring: typeof program.recurring === "boolean" ? program.recurring : null,
        durationLabel: program.durationLabel || "",
        cookieDays: Number.isFinite(Number(program.cookieDays)) && program.cookieDays !== null ? Number(program.cookieDays) : null,
        officialProgramUrl: program.officialProgramUrl || "",
        sourceUrl: program.sourceUrl || ""
      } : null,
      note: dataReady
        ? "Punteggio commerciale calcolato sui sette indicatori del modello. Il modello privilegia la ricorrenza come scelta strategica; i tassi percentuali usano la prima condizione base pubblicata, non il tier massimo."
        : "Punteggio commerciale non calcolato: i dati disponibili sono parziali. La copertura misura la completezza, non la redditività. I tassi percentuali usano la prima condizione base pubblicata; importi fissi e massimali non vengono convertiti in percentuali."
    };
  }

  function getCommercialOpportunityCatalog() {
    const registry = typeof window !== "undefined"
      ? (window.ProjectXAffiliateRegistry || {})
      : {};
    const database = getDatabase();
    const rows = [];

    database.forEach(function(tool) {
      const program = registry[String(tool.id || "")];
      if (!program) return;
      const assessment = calculateBusinessScore(tool);
      if (!assessment) return;

      rows.push({
        id:tool.id,
        name:tool.name,
        category:tool.category || "",
        score:assessment.total === null ? null : round(assessment.total, 1),
        dataCoverage:assessment.dataCoverage,
        status:assessment.status,
        verifiedProgram:Boolean(program.verified),
        commissionLabel:program.commissionLabel || "",
        recurring:typeof program.recurring === "boolean" ? program.recurring : null,
        durationLabel:program.durationLabel || "",
        cookieDays:program.cookieDays == null ? null : Number(program.cookieDays),
        officialProgramUrl:program.officialProgramUrl || "",
        sourceUrl:program.sourceUrl || "",
        productUrl:program.productUrl || "",
        envKey:program.envKey || "",
        evaluatedComponents:assessment.evaluatedComponents,
        missingComponents:assessment.missingComponents,
        assessmentNote:assessment.note
      });
    });

    return rows.sort(function(a,b) {
      if (b.dataCoverage !== a.dataCoverage) return b.dataCoverage-a.dataCoverage;
      if (b.score !== a.score) return b.score-a.score;
      return a.name.localeCompare(b.name, "it");
    });
  }


  /* =========================================================
     21. MAIN ANALYSIS
     ========================================================= */

  function analyzeAnswers(
    answers,
    aiProfile
  ) {

    answers =
      answers ||
      {};


    /*
      FIX DEFINITIVO:

      profile viene dichiarato
      e costruito PRIMA
      di essere utilizzato.
    */

    const needInput = [
      getAnswer(answers, ["painPoint","pain","problem","problems"], ""),
      getAnswer(answers, ["goals","goal","objective","objectives"], "")
    ].join(" ");

    const needInterpretation = interpretNeed(needInput);

    const mergedAiProfile =
      Object.assign(
        {},
        needInterpretation.profile || {},
        aiProfile || {}
      );

    const profile =
      buildNeedsProfile(
        answers,
        mergedAiProfile
      );


    const dominantRole =
      detectDominantRole(
        answers,
        profile
      );


    let rankedTools =
      rankTools(
        answers,
        profile
      );


    /*
      Fallback:

      se gli hard filter
      lasciano zero strumenti,
      mostra comunque gli strumenti
      più compatibili invece di
      lasciare il risultato vuoto.
    */

    if (
      !rankedTools.length &&
      CONFIG.ALLOW_SOFT_FALLBACK
    ) {

      rankedTools =
        rankTools(
          answers,
          profile,
          {
            includeFiltered:
              true
          }
        );
    }


    let stack =
      buildStack(
        rankedTools,
        answers,
        profile,
        dominantRole
      );

    /*
      The primary recommendation is the highest user-fit result.
      Stack building may add complementary tools, but cannot replace
      the best-ranked primary with a preselected or commercial choice.
    */
    const primaryCandidate =
      rankedTools[0] ||
      choosePrimary(rankedTools, dominantRole, answers) ||
      null;

    const diagnosisReady =
      needInterpretation.kind === "need" &&
      Boolean(needInterpretation.id) &&
      needInterpretation.id !== "generic-productivity" &&
      Number(needInterpretation.confidence || 0) >= 55;

    const selectedBudget = parseBudget(getAnswer(answers, ["budget", "monthlyBudget"], ""));
    const hasHardFilterMatch = rankedTools.some(function(tool) { return tool.filterPassed; });
    const noVerifiedFreeOption = !!(selectedBudget.label && selectedBudget.max === 0 && !hasHardFilterMatch);
    const noHardMatch = rankedTools.length > 0 && !hasHardFilterMatch;

    /* Never present a product that violates a declared hard constraint as the winning decision. */
    const primaryTool = diagnosisReady && !noHardMatch ? primaryCandidate : null;

    if (primaryTool) {
      stack = stack.filter(function(tool) {
        return String(tool.id || "") !== String(primaryTool.id || "");
      });
      stack.unshift(primaryTool);
      if (stack.length > CONFIG.MAX_STACK_TOOLS) {
        stack.length = CONFIG.MAX_STACK_TOOLS;
      }
    } else {
      /* A vague problem is not a license to invent a recommendation. */
      stack = [];
    }

    stack.forEach(
      function (
        tool,
        index
      ) {

        tool.role =
          index === 0
            ? "primary"
            : "complementary";
      }
    );


    const finalRanking =
      rankedTools.slice(
        0,
        15
      );


    const stackCoverage =
      calculateCoverage(
        stack,
        profile
      );


    const stackCompatibility =
      stack.length

        ? round(
            stack.reduce(
              function (
                sum,
                tool
              ) {

                return (
                  sum +
                  Number(
                    tool.compatibility ||
                    0
                  )
                );
              },
              0
            ) / stack.length,

            1
          )

        : 0;


    const valueEstimate =
      estimateValue(
        answers
      );


    const automationSuggestions =
      automationIdeas(
        answers,
        profile,
        stack
      );


    const explanations =
      explainStack(
        stack,
        profile
      );


    return {

      version:
        CONFIG.VERSION,

      profile:
        profile,

      answers:
        answers,

      needInterpretation:
        needInterpretation,

      solutionHint: {
        label: needInterpretation.label || "Soluzione operativa",
        summary: needInterpretation.summary || "Cerco il modo più semplice per arrivare al risultato.",
        confidence: needInterpretation.confidence || 0,
        preferredToolId: needInterpretation.preferredToolId || ""
      },

      solutionDiscovery:
        buildSolutionDiscovery(
          answers,
          profile,
          needInterpretation,
          answers && answers._aiSolution ? answers._aiSolution : null,
          primaryTool
        ),

      dominantRole:
        dominantRole,

      primaryRole:
        dominantRole,

      rankedTools:
        finalRanking,

      ranking:
        finalRanking,

      stack:
        stack,

      primaryTool:
        primaryTool,

      primary:
        primaryTool,

      stackCompatibility:
        stackCompatibility,

      stackCoverage:
        stackCoverage,

      missingNeeds:
        getMissingNeeds(
          profile,
          stack
        ),

      valueEstimate:
        valueEstimate,

      value:
        valueEstimate,

      automationIdeas:
        automationSuggestions,

      automationSuggestions:
        automationSuggestions,

      explanations:
        explanations,

      filters: {

        hardFiltersEnabled:
          CONFIG.ENABLE_HARD_FILTERS,

        fallbackUsed:
          rankedTools.length > 0 &&
          !rankedTools.some(
            function (tool) {

              return (
                tool.filterPassed
              );
            }
          ),

        noVerifiedFreeOption:
          noVerifiedFreeOption,

        noHardMatch:
          noHardMatch,

        team:
          getAnswer(
            answers,
            [
              "team",
              "teamSize"
            ],
            ""
          ),

        budget:
          getAnswer(
            answers,
            [
              "budget",
              "monthlyBudget"
            ],
            ""
          )
      },

      business: {

        primaryBusinessScore:
          primaryTool
            ? calculateBusinessScore(primaryTool)
            : null,

        /* Customer-fit order and commercial opportunity order are different. */
        /* Customer fit order is intentionally separated from partnership readiness. */
        customerFitOrder:
          finalRanking.map(function(tool) {
            return {
              id:tool.id,
              name:tool.name,
              compatibility:tool.compatibility
            };
          }),

        ranked:
          getCommercialOpportunityCatalog(),

        commercialOpportunities:
          getCommercialOpportunityCatalog(),

        commercialRule:
          "Le partnership sono ordinate per completezza dei dati disponibili. Nessun punteggio di redditività viene mostrato finché i sette indicatori non sono disponibili; la copertura non è una previsione di ricavi."
      }
    };
  }


  function buildSolutionDiscovery(answers, profile, needInterpretation, aiSolution, primaryTool) {
    const focusEntries = Object.keys(profile || {}).map(function(need){
      return { need:need, score:Number(profile[need]||0) };
    }).sort(function(a,b){ return b.score-a.score; });

    const focus = focusEntries[0] || {need:"automation",score:0};
    const category = String(
      (aiSolution && aiSolution.category) ||
      needInterpretation.label ||
      "Soluzione digitale"
    ).trim();

    const outcome = String(
      (aiSolution && aiSolution.outcome) ||
      needInterpretation.summary ||
      "Ridurre il lavoro manuale e arrivare al risultato con meno passaggi."
    ).trim();

    const capabilities = Array.isArray(aiSolution && aiSolution.capabilities) && aiSolution.capabilities.length
      ? aiSolution.capabilities.slice(0,6)
      : [category, "Configurazione semplice", "Automazione del passaggio principale"];

    const query = String(
      (aiSolution && aiSolution.discoveryQuery) ||
      (needInterpretation.summary || category)
    ).trim();

    const catalogConfidence = primaryTool
      ? Number(primaryTool.compatibility || 0)
      : 0;

    return {
      mode: (
        needInterpretation.id === "generic-productivity" ||
        catalogConfidence < 55
      ) ? "open" : "catalog",
      category: category,
      outcome: outcome,
      capabilities: capabilities,
      discoveryQuery: query,
      focusNeed: focus.need,
      focusScore: focus.score,
      primaryTool: primaryTool ? String(primaryTool.name || primaryTool.id || "") : "",
      catalogConfidence: catalogConfidence,
      toolTypes: Array.isArray(aiSolution && aiSolution.toolTypes) ? aiSolution.toolTypes.slice(0,4) : []
    };
  }


  /* =========================================================
     22. PUBLIC API
     ========================================================= */

  const ProjectXEngine = {

    VERSION:
      CONFIG.VERSION,

    CONFIG:
      CONFIG,

    NEEDS:
      NEEDS,

    NEED_LABELS:
      NEED_LABELS,

    PRIMARY_ROLES:
      PRIMARY_ROLES,

    analyzeAnswers:
      analyzeAnswers,

    interpretGoals:
      interpretGoals,

    interpretPainPoint:
      interpretPainPoint,

    interpretNeed:
      interpretNeed,

    buildSolutionDiscovery:
      buildSolutionDiscovery,

    buildNeedsProfile:
      buildNeedsProfile,

    detectDominantRole:
      detectDominantRole,

    rankTools:
      rankTools,

    buildStack:
      buildStack,

    getMissingNeeds:
      getMissingNeeds,

    estimateValue:
      estimateValue,

    automationIdeas:
      automationIdeas,

    calculateCoverage:
      calculateCoverage,

    calculateRedundancy:
      calculateRedundancy,

    calculateBusinessScore:
      calculateBusinessScore,

    getCommercialOpportunityCatalog:
      getCommercialOpportunityCatalog,

    toolCompatibility:
      toolCompatibility,

    getExistingTools:
      getExistingTools,

    getPreservedTools:
      getPreservedTools,

    getExcludedTools:
      getExcludedTools,

    getCoveredNeeds:
      getCoveredNeeds,

    getNeedLabel:
      function (need) {

        return (
          NEED_LABELS[need] ||
          need
        );
      },

    explainStack:
      explainStack,

    getDatabase:
      getDatabase,

    passesTeamFilter:
      passesTeamFilter,

    passesBudgetFilter:
      passesBudgetFilter,

    passesCountryLanguageFilter:
      passesCountryLanguageFilter
  };


  /* =========================================================
     23. GLOBAL EXPOSURE
     ========================================================= */

  if (
    typeof window !==
    "undefined"
  ) {

    window.ProjectXEngine =
      ProjectXEngine;

    /*
      Compatibilità con
      eventuale codice precedente.
    */

    window.StackPilotEngine =
      ProjectXEngine;
  }


})();
