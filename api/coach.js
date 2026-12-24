/* =========================================================
   PROJECT-X — AI COACH
   ---------------------------------------------------------
   Conversazione guidata: capisce problema e contesto senza
   scegliere software. Restituisce solo risposte strutturate
   utili al Decision Engine.

   Env opzionale:
   OPENAI_API_KEY
   ========================================================= */

const NEED_LABELS = {
  crm: "clienti e CRM",
  automation: "automazioni",
  email: "email",
  followup: "follow-up",
  sales: "vendite",
  quotes: "preventivi",
  excel: "Excel e dati",
  marketing: "marketing",
  projects: "progetti",
  documents: "documenti",
  appointments: "appuntamenti",
  ecommerce: "e-commerce",
  ai: "AI"
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function cleanMessages(messages) {
  if (!Array.isArray(messages)) return [];
  return messages.slice(-10).map(function (m) {
    return {
      role: m && m.role === "assistant" ? "assistant" : "user",
      content: String((m && m.content) || "").slice(0, 1200)
    };
  });
}

function inferBusiness(text) {
  const s = String(text || "").toLowerCase();
  if (/e-?commerce|shopify|woocommerce|negozio online/.test(s)) return "E-commerce";
  if (/agenzia|agency/.test(s)) return "Agenzia";
  if (/ristorante|bar|pizzeria|hotel|b&b|attività locale/.test(s)) return "Ristorante / attività locale";
  if (/startup|sturtup/.test(s)) return "Startup";
  if (/azienda|impresa|dipendenti|team/.test(s)) return "Azienda";
  if (/idraul|elettric|fabbro|muratore|geometra|avvocato|commercialista|consulente|freelance|professionista/.test(s)) return "Professionista";
  return "";
}

function inferGoals(text) {
  const s = String(text || "").toLowerCase();
  const goals = [];
  const map = [
    ["Clienti", /client|lead|contatti/],
    ["Vendite", /vendit|commercial|chiudere|ordine/],
    ["Preventivi", /preventiv|quotaz|offert/],
    ["Email", /email|posta|newsletter/],
    ["Automazioni", /automat|workflow|ripetitiv/],
    ["Documenti", /document|pdf|contratt/],
    ["Excel", /excel|foglio|spreadsheet|dati/],
    ["Progetti", /progett|scaden|task|attivit/],
    ["E-commerce", /e-?commerce|shopify|woocommerce|carrell/],
    ["Marketing", /marketing|campagn|pubblicit|social/]
  ];
  map.forEach(function (item) {
    if (item[1].test(s)) goals.push(item[0]);
  });
  return goals.slice(0, 6);
}

function inferBudget(text) {
  const s = String(text || "").toLowerCase();
  if (/gratis|nessun budget|non voglio spendere|budget.*zero|zero euro|(?:^|\\b)0\\s*(?:€|eur|euro)\\b|€\\s*0\\b/.test(s)) return "€0";
  if (/non so.*budget|budget.*non so|non ho idea.*budget|budget.*da definire|non definito/.test(s)) return "Da definire";
  const match = s.match(/€\s*(\d{1,4})|(?:^|\s)(\d{1,4})\s*(?:€|eur|euro)\b|(?:budget|spendere|spendo|investire|investimento|spesa|costo massimo)\s*(?:(?:mensile|massimo|fino a|di|circa)\s*){0,3}(\d{1,4})\b/);
  if (!match) return "";
  const n = Number(match[1] || match[2] || match[3]);
  if (!Number.isFinite(n)) return "";
  if (n === 0) return "€0";
  if (n <= 30) return "€1–30";
  if (n <= 50) return "€31–50";
  if (n <= 100) return "€51–100";
  if (n <= 250) return "€101–250";
  return "€251+";
}

function deterministicReply(answers, messages) {
  const safe = Object.assign({}, answers || {});
  const userMessages = messages.filter(function (m) { return m.role === "user"; });
  const allUserText = userMessages.map(function (m) { return m.content; }).join(" ");
  const latestUser = userMessages.length ? userMessages[userMessages.length - 1].content : "";

  if (!safe.businessType) {
    const inferredBusiness = inferBusiness(allUserText);
    if (inferredBusiness) safe.businessType = inferredBusiness;
  }

  if (!Array.isArray(safe.goals) || !safe.goals.length) {
    const inferredGoals = inferGoals(allUserText);
    if (inferredGoals.length) safe.goals = inferredGoals;
  }

  if (!safe.budget) {
    const latestIsUnknown = /^(?:non lo so|non saprei|non ne ho idea|da definire)[.! ]*$/i.test(latestUser.trim());
    const inferredBudget = latestIsUnknown ? "Da definire" : inferBudget(allUserText);
    if (inferredBudget) safe.budget = inferredBudget;
  }

  if (!safe.teamSize) {
    const teamMatch = allUserText.match(/(?:siamo(?: in)?|team di|gruppo di|con)\s*(\d{1,3})\s*(?:persone|dipendenti|collaboratori)?|(\d{1,3})\s*(?:persone|dipendenti|collaboratori)/i);
    const teamCount = teamMatch ? Number(teamMatch[1] || teamMatch[2]) : 0;
    if (/\b(?:da solo|lavoro da solo|sono solo|solo io|una sola persona)\b/i.test(allUserText)) safe.teamSize = "Solo io";
    else if (teamCount === 1) safe.teamSize = "Solo io";
    else if (teamCount >= 2 && teamCount <= 5) safe.teamSize = "2–5";
    else if (teamCount >= 6 && teamCount <= 20) safe.teamSize = "6–20";
    else if (teamCount >= 21 && teamCount <= 50) safe.teamSize = "21–50";
    else if (teamCount > 50) safe.teamSize = "51+";
    else if (/\b(team|dipendent|collaborator|persone)\b/i.test(allUserText)) safe.teamSize = "2–5";
  }

  if (!safe.painPoint && latestUser) {
    safe.painPoint = latestUser.slice(0, 800);
  }

  const hasBusiness = !!String(safe.businessType || "").trim();
  const hasPain = String(safe.painPoint || "").trim().length >= 8;
  const hasGoals = Array.isArray(safe.goals) && safe.goals.length > 0;
  const hasBudget = !!String(safe.budget || "").trim();
  const hasTeam = !!String(safe.teamSize || "").trim();

  if (!hasBusiness) {
    return { message: "Che tipo di attività hai? Puoi scegliere un esempio oppure scriverlo come lo diresti normalmente.", done: false, answers: safe, field: "businessType" };
  }
  if (!hasPain) {
    return { message: "Qual è il lavoro che ti fa perdere più tempo? Scrivimi un esempio concreto, anche senza parole tecniche.", done: false, answers: safe, field: "painPoint" };
  }
  if (!hasGoals) {
    return { message: "Cosa vuoi migliorare per prima cosa: più clienti, più vendite, meno lavoro manuale, meno errori o qualcosa di diverso?", done: false, answers: safe, field: "goals" };
  }
  if (!hasBudget) {
    return { message: "Hai già un budget mensile in mente? Anche 0 € va bene: mi serve solo per evitare proposte fuori misura.", done: false, answers: safe, field: "budget" };
  }

  /* Team size is useful but should never create a loop. Use a neutral default
     when the user did not provide it instead of asking the same question again. */
  if (!hasTeam) {
    safe.teamSize = "2–5";
  }

  return {
    message: "Perfetto. Ho già abbastanza informazioni: non ti faccio altre domande inutili. Ora trasformo il tuo problema in una direzione concreta.",
    done: true,
    answers: safe,
    field: "complete"
  };
}

function mergeAnswers(base, incoming) {
  const merged = Object.assign({}, base || {});
  const source = incoming && typeof incoming === "object" ? incoming : {};

  Object.keys(source).forEach(function (key) {
    const value = source[key];
    if (key === "goals") {
      if (Array.isArray(value) && value.length) merged.goals = value.slice(0, 6);
      return;
    }
    if (value !== null && value !== undefined && String(value).trim() !== "") {
      merged[key] = String(value).trim();
    }
  });

  if (!Array.isArray(merged.goals)) merged.goals = [];
  if (!merged.teamSize) merged.teamSize = "2–5";
  return merged;
}

function nextMissingField(answers) {
  const a = answers || {};
  if (!String(a.businessType || "").trim()) return "businessType";
  if (String(a.painPoint || "").trim().length < 8) return "painPoint";
  if (!Array.isArray(a.goals) || !a.goals.length) return "goals";
  if (!String(a.budget || "").trim()) return "budget";
  return "complete";
}

function questionForField(field) {
  const messages = {
    businessType: "Che tipo di attività hai? Puoi dirlo con parole semplici.",
    painPoint: "Qual è il lavoro che ti fa perdere più tempo oggi? Raccontami un esempio concreto.",
    goals: "Qual è il primo risultato che vuoi ottenere? Per esempio: più clienti, più vendite, meno lavoro manuale o meno errori.",
    budget: "Hai un budget mensile indicativo? Anche 0 € va bene; se non lo sai, scrivi semplicemente \"non lo so\"."
  };
  return messages[field] || "Ho già abbastanza informazioni. Procedo con il profilo.";
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ success: false, error: "Method Not Allowed" });
  }

  const body = req.body || {};
  const answers = body.answers && typeof body.answers === "object" ? body.answers : {};
  const messages = cleanMessages(body.messages);
  const apiKey = String(process.env.OPENAI_API_KEY || "").trim();

  if (body.mode === "assist") {
    const assistMessages = cleanMessages(body.messages);
    const latestQuestion = assistMessages.filter(function (m) { return m.role === "user"; }).slice(-1)[0];
    const context = body.context && typeof body.context === "object" ? body.context : {};
    const safeContext = {
      answers: context.answers && typeof context.answers === "object" ? context.answers : {},
      decision: String(context.decision || "").slice(0, 3200),
      execution: String(context.execution || "").slice(0, 2200),
      summary: String(context.summary || "").slice(0, 600)
    };
    if (!latestQuestion || !latestQuestion.content.trim()) {
      return res.status(400).json({ success: false, error: "Missing question" });
    }
    if (!apiKey) {
      return res.status(200).json({
        success: true,
        aiAvailable: false,
        aiReason: "not_configured",
        reply: "La chat di approfondimento è pronta, ma il collegamento al modello AI non è configurato. Non voglio fingere di aver analizzato la tua domanda: puoi comunque usare la decisione e i passaggi qui sopra. Quando il collegamento AI sarà attivo, potrò aiutarti a prepararne materiali e istruzioni."
      });
    }
    const assistPrompt = "Sei l'assistente operativo di PROJECT-X. Aiuti l'utente a portare avanti il caso descritto nel contesto.\n" +
      "Rispondi in italiano semplice, concreto e naturale. Considera la decisione e i passaggi già mostrati; non ricominciare da zero e non chiedere informazioni già presenti.\n" +
      "Dai una sola prossima azione chiara alla volta. Se l'utente chiede un modello, un testo, una tabella o una procedura, preparane una versione utilizzabile direttamente.\n" +
      "Non affermare di aver configurato, collegato, acquistato, inviato o modificato software: puoi spiegare e preparare materiali, ma non eseguire azioni su account esterni.\n" +
      "Non inventare funzioni, prezzi, integrazioni o nomi esatti dei menu. Se una schermata può variare, dillo e chiedi il dettaglio necessario.\n" +
      "Non promuovere prodotti in base a commissioni. Non chiedere password, dati finanziari o informazioni personali non necessarie.\n" +
      "Mantieni la risposta leggibile: brevi paragrafi, elenchi solo quando aiutano. Se serve, fai una sola domanda mirata.";
    const requestBody = {
      model: process.env.OPENAI_MODEL || "gpt-6-luna",
      reasoning: { effort: "low" },
      input: [
        { role: "system", content: [{ type: "input_text", text: assistPrompt }] },
        { role: "user", content: [{ type: "input_text", text: JSON.stringify({ context: safeContext, conversation: assistMessages }, null, 2) }] }
      ],
      max_output_tokens: 900,
      store: false
    };
    try {
      const controller = new AbortController();
      const timeout = setTimeout(function () { controller.abort(); }, 15000);
      const upstream = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": "Bearer " + apiKey },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      });
      clearTimeout(timeout);
      if (!upstream.ok) throw new Error("AI provider unavailable");
      const data = await upstream.json();
      let reply = typeof data.output_text === "string" ? data.output_text.trim() : "";
      if (!reply && Array.isArray(data.output)) {
        data.output.forEach(function (item) {
          if (reply || !item || item.type !== "message" || !Array.isArray(item.content)) return;
          item.content.forEach(function (part) {
            if (!reply && part && typeof part.text === "string") reply = part.text.trim();
          });
        });
      }
      if (!reply) throw new Error("Empty AI response");
      return res.status(200).json({ success: true, aiAvailable: true, reply: reply.slice(0, 6000) });
    } catch (error) {
      console.error("PROJECT-X assistant error", error);
      return res.status(200).json({
        success: true,
        aiAvailable: false,
        aiReason: "provider_error",
        reply: "In questo momento non riesco a elaborare la risposta AI. La tua decisione resta disponibile qui sopra: riprova tra poco, senza dover ripetere l'analisi."
      });
    }
  }

  if (!apiKey) {
    return res.status(200).json(Object.assign({ success: true, aiAvailable: false, aiReason: "provider_error" }, deterministicReply(answers, messages)));
  }

  const systemPrompt = `Sei PROJECT-X Coach. Devi capire il problema operativo dell'utente e raccogliere il minimo contesto necessario per il Decision Engine.
NON scegliere software, marchi o prodotti. NON confrontare brand. NON usare commissioni affiliate.
Fai al massimo una domanda per risposta e mantieni la conversazione breve.
Prima di fare una domanda controlla SEMPRE answers e messages.
NON chiedere un campo se è già valorizzato in answers.
NON riformulare la stessa domanda se l'utente ha già risposto in modo sufficiente.
Se businessType + painPoint + goals + budget sono già presenti, imposta done=true e non fare altre domande.
teamSize è opzionale: se manca, usa "2–5" senza chiedere un nuovo turno.
Nel JSON field deve indicare solo il prossimo campo realmente mancante.
Se field è già valorizzato in answers, NON fare quella domanda e imposta il prossimo campo mancante.
La priorità dei campi è: businessType → painPoint → goals → budget → done.
Se l'utente ha già fornito informazioni utili in una frase, estraille invece di chiedere di nuovo.
businessType ammessi: Professionista, Impresa di servizi, E-commerce, Agenzia, Ristorante / attività locale, Startup, Azienda, Altro.
goals ammessi: Clienti, Vendite, Preventivi, Email, Automazioni, Documenti, Excel, Progetti, E-commerce, Marketing.
budget ammessi: €0, €1–30, €31–50, €51–100, €101–250, €251+, Da definire. Se l'utente non conosce il budget, usa Da definire e non insistere.
Restituisci esclusivamente il JSON richiesto.`;

  const requestBody = {
    model: process.env.OPENAI_MODEL || "gpt-6-luna",
    reasoning: { effort: "low" },
    input: [
      { role: "system", content: [{ type: "input_text", text: systemPrompt }] },
      { role: "user", content: [{ type: "input_text", text: JSON.stringify({ answers: answers, messages: messages }, null, 2) }] }
    ],
    text: {
      format: {
        type: "json_schema",
        name: "project_x_coach_turn",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            message: { type: "string" },
            done: { type: "boolean" },
            field: { type: "string" },
            answers: {
              type: "object",
              additionalProperties: false,
              properties: {
                businessType: { type: "string" },
                painPoint: { type: "string" },
                goals: { type: "array", items: { type: "string", enum: ["Clienti", "Vendite", "Preventivi", "Email", "Automazioni", "Documenti", "Excel", "Progetti", "E-commerce", "Marketing"] } },
                budget: { type: "string" },
                teamSize: { type: "string" }
              },
              required: ["businessType", "painPoint", "goals", "budget", "teamSize"]
            }
          },
          required: ["message", "done", "field", "answers"]
        }
      }
    },
    max_output_tokens: 650,
    store: false
  };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(function () {
      controller.abort();
    }, 12000);

    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal
    });

    clearTimeout(timeout);

    if (!upstream.ok) {
      return res.status(200).json(Object.assign({ success: true, aiAvailable: false, aiReason: "provider_error" }, deterministicReply(answers, messages)));
    }

    const data = await upstream.json();
    let outputText = typeof data.output_text === "string" ? data.output_text.trim() : "";
    if (!outputText && Array.isArray(data.output)) {
      data.output.forEach(function (item) {
        if (outputText || !item || item.type !== "message" || !Array.isArray(item.content)) return;
        item.content.forEach(function (content) {
          if (!outputText && content && typeof content.text === "string") outputText = content.text.trim();
        });
      });
    }
    if (!outputText) {
      return res.status(200).json(Object.assign({ success: true, aiAvailable: false, aiReason: "provider_error" }, deterministicReply(answers, messages)));
    }

    let result;
    try {
      result = JSON.parse(outputText);
    } catch (e) {
      return res.status(200).json(Object.assign({ success: true, aiAvailable: false, aiReason: "provider_error" }, deterministicReply(answers, messages)));
    }

    const safeAnswers = mergeAnswers(answers, result.answers);

    safeAnswers.businessType = String(safeAnswers.businessType || "").slice(0, 80);
    safeAnswers.painPoint = String(safeAnswers.painPoint || "").slice(0, 800);
    safeAnswers.budget = String(safeAnswers.budget || "").slice(0, 20);
    safeAnswers.teamSize = String(safeAnswers.teamSize || "2–5").slice(0, 20);
    safeAnswers.goals = Array.isArray(safeAnswers.goals)
      ? safeAnswers.goals.slice(0, 6)
      : [];

    const missing = nextMissingField(safeAnswers);
    const completed = missing === "complete";

    return res.status(200).json({
      success: true,
      aiAvailable: true,
      message: completed
        ? "Perfetto. Ho già abbastanza informazioni: procediamo senza altre domande inutili."
        : (String(result.message || "").trim() && String(result.field || "") === missing
            ? String(result.message).slice(0, 1000)
            : questionForField(missing)),
      done: completed,
      field: missing,
      answers: safeAnswers
    });
  } catch (error) {
    console.error("PROJECT-X Coach error", error);
    return res.status(200).json(Object.assign({ success: true, aiAvailable: false, aiReason: "provider_error" }, deterministicReply(answers, messages)));
  }
}
