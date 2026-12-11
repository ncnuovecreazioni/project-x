(function () {
  "use strict";
  var root = document.getElementById("pxChat");
  if (!root) return;

  var workbench = document.getElementById("workbench");
  var form = document.getElementById("pxChatForm");
  var input = document.getElementById("pxChatInput");
  var thread = document.getElementById("pxChatThread");
  var send = document.getElementById("pxChatSend");
  var errorBox = document.getElementById("pxChatError");
  var messages = [];
  var answers = { businessType: "", painPoint: "", goals: [], budget: "", teamSize: "" };
  var busy = false;

  if (workbench) workbench.classList.add("px-chat-mode");

  function addMessage(role, content, extraClass) {
    var article = document.createElement("article");
    article.className = "px-chat-message " + role + (extraClass ? " " + extraClass : "");
    var avatar = document.createElement("span");
    avatar.className = "px-chat-avatar";
    avatar.textContent = role === "assistant" ? "X" : "TU";
    var body = document.createElement("div");
    var label = document.createElement("b");
    label.textContent = role === "assistant" ? "PROJECT-X" : "TU";
    var paragraph = document.createElement("p");
    paragraph.textContent = content;
    body.appendChild(label);
    body.appendChild(paragraph);
    article.appendChild(avatar);
    article.appendChild(body);
    thread.appendChild(article);
    thread.scrollTop = thread.scrollHeight;
    return article;
  }

  function setBusy(value) {
    busy = value;
    send.disabled = value;
    input.disabled = value;
    send.innerHTML = value ? "Attendi…" : 'Invia <span>↑</span>';
  }

  function normalizeGoal(goal) {
    var map = {
      "Clienti": "Gestire clienti",
      "Vendite": "Aumentare vendite",
      "Preventivi": "Risparmiare tempo",
      "Email": "Automatizzare attività",
      "Automazioni": "Automatizzare attività",
      "Documenti": "Gestire documenti",
      "Excel": "Lavorare con dati ed Excel",
      "Progetti": "Organizzare progetti",
      "E-commerce": "Aumentare vendite",
      "Marketing": "Aumentare vendite"
    };
    return map[goal] || goal;
  }

  function choose(selector, attribute, value) {
    if (!value) return;
    var button = Array.prototype.find.call(document.querySelectorAll(selector), function (item) {
      return item.getAttribute(attribute) === String(value);
    });
    if (button && !button.classList.contains("is-selected")) button.click();
  }

  function handoffToDecisionEngine(finalAnswers) {
    var a = finalAnswers || answers;
    var problem = String(a.painPoint || messages.filter(function (m) { return m.role === "user"; }).map(function (m) { return m.content; }).join(" "));
    var field = document.getElementById("quickProblem");
    if (field) {
      field.value = problem.slice(0, 1000);
      field.dispatchEvent(new Event("input", { bubbles: true }));
    }
    choose("[data-business]", "data-business", a.businessType);
    choose("[data-team]", "data-team", a.teamSize);
    choose("[data-budget]", "data-budget", a.budget);
    (Array.isArray(a.goals) ? a.goals : []).map(normalizeGoal).forEach(function (goal) {
      choose("[data-goal]", "data-goal", goal);
    });
    if (workbench) { workbench.classList.remove("px-chat-mode"); workbench.classList.add("px-form-mode"); }
    var analyze = document.getElementById("analyzeNow");
    if (analyze) {
      analyze.click();
    } else {
      errorBox.hidden = false;
      errorBox.textContent = "Ho raccolto le informazioni, ma non riesco ad avviare l'analisi. Puoi usare il modulo qui sotto.";
      if (workbench) workbench.classList.add("px-form-mode");
    }
  }

  async function submitMessage(text) {
    var value = String(text || "").trim();
    if (!value || busy) return;
    errorBox.hidden = true;
    messages.push({ role: "user", content: value });
    addMessage("user", value);
    input.value = "";
    setBusy(true);
    var typing = addMessage("assistant", "Sto mettendo insieme quello che mi hai raccontato…", "typing");

    try {
      var controller = new AbortController();
      var timeout = setTimeout(function () { controller.abort(); }, 18000);
      var response = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: answers, messages: messages }),
        signal: controller.signal
      });
      clearTimeout(timeout);
      var data = await response.json();
      typing.remove();
      if (!response.ok || !data || data.success === false) throw new Error("Risposta non disponibile");
      answers = data.answers || answers;
      var reply = String(data.message || "Ho capito. Dimmi qualcosa in più sul risultato che vuoi ottenere.");
      messages.push({ role: "assistant", content: reply });
      addMessage("assistant", reply);
      if (data.aiAvailable === false) {
        errorBox.hidden = false;
        errorBox.textContent = data.aiReason === "not_configured" ? "Il collegamento AI non è configurato per questa versione del sito. Puoi completare l’analisi, ma la conversazione intelligente non è attiva." : "Il servizio AI ha restituito un errore. Non ho simulato una risposta: puoi completare l’analisi e riprovare più tardi.";
      }
      if (data.done) {
        addMessage("assistant", "Adesso passo il tuo caso al motore di confronto. Ti mostrerò una proposta e i prossimi passi, senza scegliere in base alle commissioni.");
        setTimeout(function () { handoffToDecisionEngine(answers); }, 850);
      }
    } catch (err) {
      typing.remove();
      messages.pop();
      errorBox.hidden = false;
      errorBox.textContent = "Non riesco a collegarmi in questo momento. Riprova tra poco oppure usa il modulo tradizionale.";
      input.value = value;
    } finally {
      setBusy(false);
      input.focus();
    }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    submitMessage(input.value);
  });

  document.getElementById("pxChatExample").addEventListener("click", function () {
    input.value = "Ho una piccola attività e ricevo richieste dai clienti via email e WhatsApp. Le ricopio a mano in un foglio Excel, preparo i preventivi e poi rischio di dimenticare chi devo ricontattare. Vorrei organizzare tutto e automatizzare i passaggi ripetitivi.";
    input.focus();
  });

  document.getElementById("pxChatUseForm").addEventListener("click", function () {
    if (workbench) {
      workbench.classList.remove("px-chat-mode");
      workbench.classList.add("px-form-mode");
    }
    var field = document.getElementById("quickProblem");
    if (field) field.focus();
  });

  input.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  var followupForm = document.getElementById("pxFollowupForm");
  if (followupForm) {
    var followupInput = document.getElementById("pxFollowupInput");
    var followupThread = document.getElementById("pxFollowupThread");
    var followupSend = document.getElementById("pxFollowupSend");
    var followupError = document.getElementById("pxFollowupError");
    var followupMessages = [];

    function projectContext() {
      var saved = {};
      try { saved = JSON.parse(localStorage.getItem("projectx_case_2026_v1") || "{}") || {}; } catch (e) {}
      return {
        answers: saved.answers || {
          painPoint: saved.problem || "",
          businessType: saved.businessType || "",
          teamSize: saved.teamSize || "",
          budget: saved.budget || "",
          goals: saved.goals || []
        },
        decision: String((document.getElementById("decisionMount") || {}).innerText || "").slice(0, 3200),
        execution: String((document.getElementById("executionMount") || {}).innerText || "").slice(0, 2200),
        summary: String((document.getElementById("resultSummary") || {}).innerText || "").slice(0, 600)
      };
    }

    followupForm.addEventListener("submit", async function (event) {
      event.preventDefault();
      var question = String(followupInput.value || "").trim();
      if (!question || followupSend.disabled) return;
      followupMessages.push({ role: "user", content: question });
      var userNode = document.createElement("article");
      userNode.className = "px-chat-message user";
      userNode.innerHTML = '<span class="px-chat-avatar">TU</span><div><b>TU</b><p></p></div>';
      userNode.querySelector("p").textContent = question;
      followupThread.appendChild(userNode);
      followupThread.scrollTop = followupThread.scrollHeight;
      followupInput.value = "";
      followupSend.disabled = true;
      followupSend.textContent = "Attendi…";
      followupError.hidden = true;
      var typingNode = document.createElement("article");
      typingNode.className = "px-chat-message assistant typing";
      typingNode.innerHTML = '<span class="px-chat-avatar">X</span><div><b>PROJECT-X</b><p>Sto preparando una risposta sul tuo progetto…</p></div>';
      followupThread.appendChild(typingNode);
      followupThread.scrollTop = followupThread.scrollHeight;
      try {
        var controller = new AbortController();
        var timeout = setTimeout(function () { controller.abort(); }, 18000);
        var response = await fetch("/api/coach", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "assist", context: projectContext(), messages: followupMessages }),
          signal: controller.signal
        });
        clearTimeout(timeout);
        var data = await response.json();
        typingNode.remove();
        if (!response.ok || !data || !data.reply) throw new Error("Assistant unavailable");
        followupMessages.push({ role: "assistant", content: String(data.reply) });
        var answerNode = document.createElement("article");
        answerNode.className = "px-chat-message assistant";
        answerNode.innerHTML = '<span class="px-chat-avatar">X</span><div><b>PROJECT-X</b><p></p></div>';
        answerNode.querySelector("p").textContent = data.reply;
        followupThread.appendChild(answerNode);
        if (data.aiAvailable === false) {
          followupError.hidden = false;
          followupError.textContent = "La risposta automatica AI non è disponibile: non ho simulato un risultato. Riprova quando il collegamento sarà attivo.";
        }
      } catch (err) {
        typingNode.remove();
        followupMessages.pop();
        followupInput.value = question;
        followupError.hidden = false;
        followupError.textContent = "Non riesco a collegarmi in questo momento. Riprova tra poco.";
      } finally {
        followupSend.disabled = false;
        followupSend.innerHTML = 'Chiedi <span>↑</span>';
        followupInput.focus();
        followupThread.scrollTop = followupThread.scrollHeight;
      }
    });
    followupInput.addEventListener("keydown", function (event) {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        followupForm.requestSubmit();
      }
    });
  }
})();