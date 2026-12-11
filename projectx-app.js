/* PROJECT-X — one clear workflow, one explainable decision */
(function(){
  "use strict";

  var E = window.ProjectXEngine;
  var $ = function(id){ return document.getElementById(id); };
  var STORAGE_KEY = "projectx_case_2026_v1";
  var SESSION_ID = "px-" + Date.now() + "-" + Math.random().toString(36).slice(2,8);
  var state = {
    step:1,
    goals:[],
    businessType:"",
    teamSize:"",
    budget:"",
    automationLevel:"",
    techLevel:"",
    selectedTools:[],
    result:null,
    answers:null,
    refineCount:0,
    leadIntent:"implementation"
  };

  var REFINE_CHOICES = [
    {goal:"Automatizzare attività", text:"Voglio automatizzare attività ripetitive e collegare strumenti diversi."},
    {goal:"Gestire clienti", text:"Voglio gestire clienti, richieste e follow-up in un unico processo."},
    {goal:"Aumentare vendite", text:"Voglio acquisire clienti, seguire le vendite e non perdere i contatti."},
    {goal:"Lavorare con dati ed Excel", text:"Voglio lavorare con Excel e dati riducendo copia-incolla e report manuali."},
    {goal:"Organizzare progetti", text:"Voglio organizzare attività, progetti, responsabili e scadenze."},
    {goal:"Gestire documenti", text:"Voglio gestire documenti, file e archivi in modo ordinato."}
  ];
  function escapeHtml(value){
    return String(value == null ? "" : value).replace(/[&<>"']/g,function(ch){
      return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch];
    });
  }
  function text(value){ return String(value == null ? "" : value).trim(); }
  function toolId(tool){ return String(tool && (tool.id || tool.name) || ""); }
  function toolName(tool){ return String(tool && (tool.name || tool.id) || "Software"); }
  function toolDescription(tool){ return String(tool && tool.description || "Strumento compatibile con una parte delle esigenze indicate."); }
  function primaryOf(result){
    if (!result) return null;
    if (result.filters && (result.filters.noVerifiedFreeOption || result.filters.noHardMatch)) return null;
    var need=result.needInterpretation||{};
    if (need.id==="generic-productivity" || Number(need.confidence||0)<55) return null;
    return result.primaryTool || result.primary || (result.rankedTools && result.rankedTools[0]) || null;
  }
  function scoreOf(tool){
    return Math.max(0,Math.min(100,Math.round(Number(tool && (tool.compatibility != null ? tool.compatibility : tool.score) || 0))));
  }
  function getDatabase(){
    try{
      if(E && typeof E.getDatabase === "function"){
        var data=E.getDatabase();
        if(Array.isArray(data)) return data;
        if(data && data.tools) return Object.values(data.tools);
      }
    }catch(error){}
    return Array.isArray(window.SOFTWARE_DATABASE) ? window.SOFTWARE_DATABASE : [];
  }
  function databaseTool(id){
    var wanted=String(id);
    return getDatabase().find(function(tool){return toolId(tool)===wanted;}) || null;
  }
  function showToast(message){
    var toast=$("toast");
    if(!toast) return;
    toast.textContent=message;
    toast.classList.add("is-visible");
    window.clearTimeout(showToast.timer);
    showToast.timer=window.setTimeout(function(){toast.classList.remove("is-visible");},2600);
  }
  function showFormMessage(message){
    if($("formMessage")) $("formMessage").textContent=message || "";
  }
  function track(name,meta){
    try{
      if(localStorage.getItem("projectx_privacy_consent_v1")!=="analytics") return;
      fetch("/api/event",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({event:name,sessionId:SESSION_ID,meta:meta||{}})
      }).catch(function(){});
    }catch(error){}
  }
  function setView(view){
    $("homeView").hidden=view!=="home";
    $("loadingView").hidden=view!=="loading";
    $("resultsView").hidden=view!=="results";
    window.scrollTo({top:0,behavior:"smooth"});
  }

  function collectAnswers(){
    var selected=state.selectedTools.map(databaseTool).filter(Boolean);
    return {
      painPoint:text($("quickProblem").value),
      goals:state.goals.slice(),
      businessType:state.businessType,
      teamSize:state.teamSize,
      budget:state.budget,
      techLevel:state.techLevel,
      automationLevel:state.automationLevel,
      existingTools:selected.map(toolName),
      integrations:selected.map(toolName),
      doNotChange:[],
      doNotReplace:[],
      keepTools:[],
      toolsToKeep:[],
      hours:"",
      hourlyValue:""
    };
  }
  function saveCase(){
    try{
      localStorage.setItem(STORAGE_KEY,JSON.stringify({
        problem:$("quickProblem").value,
        goals:state.goals,
        businessType:state.businessType,
        teamSize:state.teamSize,
        budget:state.budget,
        automationLevel:state.automationLevel,
        techLevel:state.techLevel,
        selectedTools:state.selectedTools,
        answers:collectAnswers()
      }));
      /* Keep the established Report PRO and legacy pages in sync. */
      localStorage.setItem("projectx_answers_v2", JSON.stringify(collectAnswers()));
    }catch(error){}
  }
  function restoreCase(){
    try{
      var saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||"null");
      if(!saved) return;
      $("quickProblem").value=saved.problem||"";
      state.goals=Array.isArray(saved.goals)?saved.goals.slice(0,3):[];
      state.businessType=saved.businessType||"";
      state.teamSize=saved.teamSize||"";
      state.budget=saved.budget||"";
      state.automationLevel=saved.automationLevel||"";
      state.techLevel=saved.techLevel||"";
      state.selectedTools=Array.isArray(saved.selectedTools)?saved.selectedTools.slice(0,8):[];
      updateSelections();
      updateToolSearch();
      updateCharCount();
    }catch(error){}
  }

  function updateStepper(){
    document.querySelectorAll("[data-step-indicator]").forEach(function(item){
      var n=Number(item.getAttribute("data-step-indicator"));
      item.classList.toggle("is-active",n===state.step);
      item.classList.toggle("is-done",n<state.step);
    });
  }
  function goStep(number){
    state.step=Math.max(1,Math.min(3,number));
    ["step1","step2","step3"].forEach(function(id,index){
      $(id).hidden=(index+1)!==state.step;
    });
    updateStepper();
    showFormMessage("");
    saveCase();
    if(state.step===3) updateToolSearch();
    var workbench=$("workbench");
    if(workbench) workbench.scrollIntoView({behavior:"smooth",block:"start"});
  }
  function updateCharCount(){
    var field=$("quickProblem");
    var count=field ? field.value.length : 0;
    if($("charCount")) $("charCount").textContent=count+" / 1000";
    if($("problemHint")) $("problemHint").textContent=count<30?"Un dettaglio concreto rende la scelta più precisa.":"Bene. È sufficiente per iniziare la diagnosi.";
  }
  function updateSelections(){
    document.querySelectorAll("[data-goal]").forEach(function(button){
      var selected=state.goals.indexOf(button.getAttribute("data-goal"))>=0;
      button.classList.toggle("is-selected",selected);
      button.setAttribute("aria-pressed",selected?"true":"false");
    });
    [
      ["data-business","businessType"],["data-team","teamSize"],["data-budget","budget"],
      ["data-automation","automationLevel"],["data-tech","techLevel"]
    ].forEach(function(pair){
      document.querySelectorAll("["+pair[0]+"]").forEach(function(button){
        var selected=button.getAttribute(pair[0])===state[pair[1]];
        button.classList.toggle("is-selected",selected);
        button.setAttribute("aria-pressed",selected?"true":"false");
      });
    });
    renderSelectedTools();
  }
  function renderSelectedTools(){
    var mount=$("selectedTools");
    if(!mount) return;
    mount.innerHTML="";
    if(!state.selectedTools.length){
      var empty=document.createElement("span");
      empty.className="empty-selection";
      empty.textContent="Nessuno selezionato. Puoi continuare lo stesso.";
      mount.appendChild(empty);
      return;
    }
    state.selectedTools.forEach(function(id){
      var tool=databaseTool(id);
      if(!tool) return;
      var chip=document.createElement("span");
      chip.className="selected-chip";
      var label=document.createElement("span");
      label.textContent=toolName(tool);
      var remove=document.createElement("button");
      remove.type="button";
      remove.setAttribute("aria-label","Rimuovi "+toolName(tool));
      remove.setAttribute("data-remove-tool",id);
      remove.textContent="×";
      chip.appendChild(label);
      chip.appendChild(remove);
      mount.appendChild(chip);
    });
  }
  function renderToolOptions(){
    var mount=$("toolResults");
    if(!mount) return;
    var query=text($("toolSearch").value).toLowerCase();
    mount.innerHTML="";
    if(query.length<2){
      var hint=document.createElement("div");
      hint.className="empty-selection";
      hint.textContent="Digita almeno 2 lettere per cercare nel catalogo.";
      mount.appendChild(hint);
      return;
    }
    var matches=getDatabase().filter(function(tool){
      return (toolName(tool)+" "+String(tool.category||"")).toLowerCase().indexOf(query)>=0;
    }).slice(0,18);
    if(!matches.length){
      var no=document.createElement("div");
      no.className="empty-selection";
      no.textContent="Non trovo questo nome nel catalogo. Puoi comunque continuare senza selezionarlo.";
      mount.appendChild(no);
      return;
    }
    matches.forEach(function(tool){
      var id=toolId(tool);
      var button=document.createElement("button");
      button.type="button";
      button.className="tool-pick"+(state.selectedTools.indexOf(id)>=0?" is-selected":"");
      button.setAttribute("data-tool-id",id);
      button.disabled=state.selectedTools.indexOf(id)<0 && state.selectedTools.length>=8;
      var name=document.createElement("span");
      name.textContent=(state.selectedTools.indexOf(id)>=0?"✓ ":"+ ")+toolName(tool);
      var cat=document.createElement("small");
      cat.textContent=String(tool.category||"Software");
      button.appendChild(name);
      button.appendChild(cat);
      mount.appendChild(button);
    });
  }
  function updateToolSearch(){
    if($("toolSearch")) renderToolOptions();
    renderSelectedTools();
  }

  function safeLink(url){
    var value=String(url||"");
    return /^https?:\/\//i.test(value) || /^\/api\/affiliate\?tool=[a-z0-9-]+/i.test(value) ? value : "";
  }
  function affiliateProgram(id){
    var registry=window.ProjectXAffiliateRegistry||{};
    return registry[String(id||"").toLowerCase()]||null;
  }
  function outboundUrl(tool){
    var id=String(tool && tool.id || "").toLowerCase();
    var affiliate=safeLink(tool && tool.affiliateUrl);
    if(affiliate) return {url:affiliate,commercial:true};
    if(affiliateProgram(id)) return {url:"/api/affiliate?tool="+encodeURIComponent(id)+"&source=decision",commercial:true};
    var fallback=safeLink(tool && (tool.url || tool.website || tool.pricingUrl));
    return {url:fallback,commercial:false};
  }
  function officialPricing(tool){
    return safeLink(tool && tool.pricingUrl);
  }
  function guideUrl(tool){
    var id=String(tool && tool.id || "").trim();
    return id ? "/tutorial.html?tool="+encodeURIComponent(id) : "";
  }
  function compareUrl(tool,other){
    if(!tool || !other || !tool.id || !other.id) return "";
    return "/compare.html?a="+encodeURIComponent(tool.id)+"&b="+encodeURIComponent(other.id);
  }

  function reasonsFor(tool,answers){
    var reasons=[];
    if(Number(tool.needsCoverage||0)>=60) reasons.push("Copre bene le esigenze che hai indicato, non soltanto una singola funzione.");
    if(Number(tool.functionalityScore||0)>=60) reasons.push("Le funzioni disponibili sono coerenti con il lavoro che vuoi migliorare.");
    if(answers.existingTools && answers.existingTools.length){
      if(Number(tool.existingToolBonus||0)>0) reasons.push("Tiene conto di uno strumento che utilizzi già: prima valorizziamo ciò che hai.");
      else reasons.push("La selezione ha considerato gli strumenti che utilizzi già e le integrazioni dichiarate.");
    }
    if(answers.budget && tool.budgetPriceVerified===true) reasons.push("Il prezzo presente nel catalogo rispetta il limite mensile indicato.");
    else if(answers.budget && tool.budgetPriceVerified===false) reasons.push("Il prezzo aggiornato non è verificato nel catalogo: va controllato sul sito ufficiale.");
    if(answers.teamSize && tool.filterPassed!==false) reasons.push("È compatibile con la dimensione del team dichiarata.");
    if(Number(tool.simplicityScore||0)>=75) reasons.push("Il livello di complessità è coerente con una partenza concreta, senza sovraccaricare il processo.");
    if(!reasons.length && tool.description) reasons.push("È tra gli strumenti con la migliore aderenza complessiva ai bisogni e ai vincoli inseriti.");
    if(reasons.length>4) reasons.length=4;
    return reasons;
  }
  function renderClarification(need){
    var mount=$("clarifyMount");
    var options=REFINE_CHOICES.map(function(item,index){
      return '<button type="button" class="choice" data-refine="'+index+'">'+escapeHtml(item.goal)+'</button>';
    }).join("");
    mount.innerHTML=
      '<section class="clarify-card">'+
        '<span class="overline">UN DETTAGLIO PRIMA DI SCEGLIERE</span>'+
        '<h2>Non ti consiglio un marchio a caso.</h2>'+
        '<p>'+escapeHtml(need && need.summary || "La descrizione è ancora ampia. Indichiamo prima il processo che vuoi migliorare.")+' Scegli la priorità più vicina: userò questa informazione per rifare il confronto.</p>'+
        '<div class="clarify-actions">'+options+'</div>'+
      '</section>';
  }
  function renderDecision(result,tool,answers){
    var link=outboundUrl(tool);
    var guide=guideUrl(tool);
    var pricing=officialPricing(tool);
    var score=scoreOf(tool);
    var reasons=reasonsFor(tool,answers);
    var commercial=link.commercial;
    var explanation=(result.explanations||[]).find(function(item){
      return item && (
        String(item.toolId||"")===String(tool.id||"") ||
        String(item.name||"")===toolName(tool) ||
        String(item.tool||"")===toolName(tool)
      );
    });
    var explanationText=explanation && explanation.why ? '<p class="decision-explanation">'+escapeHtml(explanation.why)+'</p>' : "";
    var actionLinks="";
    if(link.url) actionLinks+='<a class="button button-primary" href="'+escapeHtml(link.url)+'" target="_blank" rel="noopener noreferrer">Vai al sito dello strumento <span>↗</span></a>';
    if(guide) actionLinks+='<a class="button button-outline" href="'+escapeHtml(guide)+'">Apri la guida pratica <span>→</span></a>';
    if(pricing) actionLinks+='<a class="small-link" href="'+escapeHtml(pricing)+'" target="_blank" rel="noopener noreferrer">Controlla prezzi e piani</a>';
    var caution="";
    var needId=result.needInterpretation && result.needInterpretation.id || "";
    if(tool.filterPassed===false || (result.filters && result.filters.fallbackUsed)){
      caution='<div class="confidence-note">Attenzione: nessuno strumento ha superato tutti i vincoli indicati. Questa è la proposta più vicina, ma prima di acquistare va verificato il vincolo che non combacia.</div>';
    }else if(score<55){
      caution='<div class="confidence-note">L’aderenza è moderata. Usa questa proposta come pista da verificare, non come scelta definitiva.</div>';
    }else if(needId==="accounting"){
      caution='<div class="confidence-note">Prima di adottare un gestionale contabile in Italia, verifica fatturazione elettronica, IVA, lingua, assistenza e requisiti fiscali applicabili con il fornitore e il tuo consulente. PROJECT-X non certifica la conformità fiscale del prodotto.</div>';
    }else if(needId==="ecommerce"){
      caution='<div class="confidence-note">Questa scelta riguarda la piattaforma del negozio. Email marketing, SMS e recupero carrelli sono strumenti complementari: aggiungili soltanto dopo aver validato catalogo, pagamenti, spedizioni e gestione ordini.</div>';
    }else if(needId==="support"){
      caution='<div class="confidence-note">Verifica che il piano scelto includa il flusso di ticket, gli SLA, l’assegnazione ai responsabili e i canali di assistenza che ti servono. Le funzioni possono cambiare tra i piani del fornitore.</div>';
    }else if(needId==="social-content" && tool.id==="canva"){
      caution='<div class="confidence-note">Canva copre creazione e organizzazione dei contenuti. Prima di considerarlo il tuo sistema social completo, verifica la programmazione diretta per ciascun canale e le funzioni di approvazione che ti servono.</div>';
    }
    var budgetCaution = answers.budget && tool.budgetPriceVerified === false
      ? '<div class="confidence-note">Prezzo non verificato: il catalogo non contiene un costo aggiornato per questo prodotto. La compatibilità funzionale non significa che rientri nel budget; controlla il piano e i limiti sul sito ufficiale.</div>'
      : "";

    $("decisionMount").innerHTML=
      '<article class="decision-card">'+
        '<div class="decision-head">'+
          '<div>'+
            '<div class="decision-kicker">LA SCELTA PRINCIPALE / '+escapeHtml(String(tool.category||"SOFTWARE").toUpperCase())+'</div>'+
            '<h2>'+escapeHtml(toolName(tool))+'</h2>'+
            '<p class="decision-description">'+escapeHtml(toolDescription(tool))+'</p>'+
          '</div>'+
          '<div class="fit-box" style="--fit-score:'+Math.max(0,Math.min(100,Number(score)||0))+'%" role="img" aria-label="Aderenza stimata al bisogno: '+score+' per cento"><div class="fit-ring"><div class="fit-number">'+score+'%</div><div class="fit-label">ADERENZA<br>AL TUO CASO</div></div></div>'+
        '</div>'+
        '<div class="decision-divider"></div>'+
        '<div class="decision-lower">'+
          '<div><h3>Perché questa scelta</h3><ul class="reason-list">'+reasons.map(function(reason){return '<li>'+escapeHtml(reason)+'</li>';}).join("")+'</ul>'+explanationText+'</div>'+
          '<div><h3>La prossima mossa</h3><p class="decision-description">Non configurare tutto. Parti dal processo che hai descritto, prova un solo flusso reale e verifica se il lavoro migliora.</p><div class="decision-actions">'+actionLinks+'</div>'+(commercial?'<p class="commercial-note">Trasparenza: questo collegamento può generare una commissione per PROJECT-X. La commissione non entra nel punteggio e non determina la scelta.</p>':"")+'</div>'+
        '</div>'+
        caution+
        budgetCaution+
      '</article>';
  }
  function automationText(result){
    var items=result && (result.automationIdeas || result.automationSuggestions);
    if(!Array.isArray(items) || !items.length) return "";
    var first=items[0];
    if(typeof first==="string") return first;
    return String(first.title || first.name || first.description || "");
  }
  function renderExecution(result,tool,answers){
    var firstAutomation=automationText(result);
    var process=answers.painPoint || "il passaggio che oggi richiede più lavoro manuale";
    var step2=firstAutomation || "Collega soltanto gli strumenti indispensabili e automatizza un unico passaggio.";
    $("executionMount").innerHTML=
      '<section class="execution-section">'+
        '<div class="execution-header"><div><span class="overline">DALLA DECISIONE ALLA PRATICA</span><h2>Tre mosse. Nessuna complicazione.</h2></div><p>Il risultato non è comprare un software: è migliorare un processo e poterlo dimostrare.</p></div>'+
        '<div class="execution-grid">'+
          '<article class="execution-card"><span>01 / IMPOSTA</span><h3>Parti dal problema reale.</h3><p>Configura '+escapeHtml(toolName(tool))+' soltanto per gestire: '+escapeHtml(process)+'.</p><small>Prima un processo, poi il resto.</small></article>'+
          '<article class="execution-card"><span>02 / TESTA</span><h3>Prova un flusso completo.</h3><p>'+escapeHtml(step2)+'</p><small>Usa casi reali, non esempi teorici.</small></article>'+
          '<article class="execution-card"><span>03 / MISURA</span><h3>Controlla il risultato.</h3><p>Confronta tempo impiegato, errori, passaggi manuali e attività dimenticate prima e dopo.</p><small>Se non migliora, correggi prima di aggiungere strumenti.</small></article>'+
        '</div>'+
      '</section>';
  }
  function renderDetails(result,tool){
    var alternatives=(result.rankedTools||result.ranking||[]).filter(function(item){
      return item && String(item.id||"")!==String(tool.id||"") && item.filterPassed!==false;
    }).slice(0,3);
    var stack=(result.stack||[]).filter(function(item){
      return item && String(item.id||"")!==String(tool.id||"");
    }).slice(0,3);
    var altHtml=alternatives.map(function(item){
      var compare=compareUrl(tool,item);
      var price=officialPricing(item);
      return '<div class="tool-row"><div class="tool-row-main"><b>'+escapeHtml(toolName(item))+'</b><small>'+escapeHtml(item.category||"Software")+' · aderenza '+scoreOf(item)+'%</small></div><div class="tool-row-actions">'+(compare?'<a class="small-link" href="'+escapeHtml(compare)+'">Confronta</a>':"")+(price?'<a class="small-link" href="'+escapeHtml(price)+'" target="_blank" rel="noopener noreferrer">Prezzi</a>':"")+'</div></div>';
    }).join("");
    var stackHtml=stack.map(function(item){
      return '<div class="detail-row"><b>'+escapeHtml(toolName(item))+'</b><span>'+escapeHtml(item.category||"Complementare")+'</span></div>';
    }).join("");
    var weights=E && E.CONFIG && E.CONFIG.WEIGHTS ? E.CONFIG.WEIGHTS : {};
    var weightLabels={needs:"Aderenza ai bisogni",functionality:"Funzionalità",budget:"Budget",integrations:"Integrazioni",simplicity:"Semplicità",team:"Dimensione del team",countryLanguage:"Paese e lingua",scalability:"Possibilità di crescita"};
    var weightHtml=Object.keys(weights).map(function(key){
      var value=Math.max(0,Math.min(100,Number(weights[key])||0));
      return '<div class="weight-row"><div class="weight-row-head"><b>'+escapeHtml(weightLabels[key]||key)+'</b><strong>'+value+'%</strong></div><div class="weight-track" role="progressbar" aria-label="'+escapeHtml(weightLabels[key]||key)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+value+'"><i style="width:'+value+'%"></i></div></div>';
    }).join("");
    $("detailMount").innerHTML=
      '<div class="detail-grid">'+
        '<section class="detail-card"><h3>Non aggiungere software senza motivo.</h3><p>Questi sono gli strumenti complementari emersi dal confronto. Non sono acquisti obbligatori: attivali soltanto quando il processo principale lo richiede.</p>'+ (stackHtml?'<div class="detail-list">'+stackHtml+'</div>':'<div class="detail-row"><b>Per ora basta la scelta principale.</b><span>Nessun complemento necessario</span></div>')+'</section>'+
        '<section class="detail-card"><h3>Come viene presa la decisione.</h3><p>Questi sono i pesi di base del motore. Il risultato viene poi corretto per valorizzare gli strumenti che usi già e le integrazioni effettive. Le commissioni commerciali sono escluse dal calcolo.</p><div class="weight-list">'+weightHtml+'</div></section>'+
      '</div>'+
      '<details class="advanced"><summary>VEDI LE ALTERNATIVE VALUTATE</summary><div class="advanced-body">'+(altHtml || '<p class="field-help">Non ci sono alternative con un livello di compatibilità sufficiente e vincoli rispettati.</p>')+'</div></details>';
  }
  function renderResults(result){
    var tool=primaryOf(result);
    var need=result.needInterpretation||{};
    var answers=state.answers||collectAnswers();
    var recommendationReady=!!tool && need.id!=="generic-productivity" && Number(need.confidence||0)>=55;
    $("resultsActions").hidden=!recommendationReady;
    $("resultsFootnote").hidden=!recommendationReady;
    $("reportProLink").hidden=!recommendationReady;
    $("clarifyMount").innerHTML="";
    $("decisionMount").innerHTML="";
    $("executionMount").innerHTML="";
    $("detailMount").innerHTML="";
    if(need.id==="generic-productivity" || Number(need.confidence||0)<55){
      if(state.refineCount<2){
        $("resultSummary").textContent="La descrizione è ancora ampia. Prima di proporti un marchio, preciso con te il processo da migliorare.";
        renderClarification(need);
      }else{
        $("resultSummary").textContent="Non ho ancora elementi sufficienti per indicarti uno strumento con serietà.";
        $("clarifyMount").innerHTML=
          '<section class="clarify-card">'+
            '<span class="overline">NON FORZIAMO UNA RISPOSTA</span>'+
            '<h2>Mi serve un caso concreto.</h2>'+
            '<p>Scrivi un esempio reale: cosa ricevi, quali passaggi fai oggi e quale risultato vorresti ottenere. Preferisco chiederti un dettaglio in più piuttosto che consigliarti un software a caso.</p>'+
            '<button class="button button-primary" type="button" id="returnToCase">Rivedi il problema →</button>'+
          '</section>';
      }
      return;
    }
    if(!tool){
      if(need.kind==="greeting"){
        $("resultSummary").textContent="Ciao! Per prendere una decisione, dimmi quale attività vuoi migliorare.";
        $("clarifyMount").innerHTML='<section class="clarify-card"><span class="overline">DA DOVE PARTIAMO</span><h2>Qual è il problema da risolvere?</h2><p>Descrivi un passaggio concreto, anche in parole semplici. PROJECT-X confronterà gli strumenti solo dopo aver capito che cosa serve.</p><button class="button button-primary" type="button" id="returnToCase">Descrivi il problema →</button></section>';
      }else if(result.filters && result.filters.noVerifiedFreeOption){
        $("resultSummary").textContent="Hai indicato un budget di 0 €. Non ti propongo un prodotto a pagamento o con prezzo sconosciuto come se fosse gratuito.";
        $("clarifyMount").innerHTML='<section class="clarify-card"><span class="overline">VINCOLO DI BUDGET</span><h2>Nessun piano gratuito verificato nel catalogo.</h2><p>Per rispettare davvero il tuo limite, PROJECT-X non sceglie un marchio senza conoscere il prezzo. Puoi modificare il budget oppure verificare i piani gratuiti disponibili prima di ripetere l’analisi.</p><button class="button button-primary" type="button" id="returnToCase">Rivedi i vincoli →</button></section>';
      }else if(result.filters && result.filters.noHardMatch){
        $("resultSummary").textContent="Nessuno strumento del catalogo rispetta tutti i vincoli che hai indicato. Non forziamo una scelta sbagliata.";
        $("clarifyMount").innerHTML='<section class="clarify-card"><span class="overline">VINCOLI DA RIVEDERE</span><h2>Nessuna soluzione supera i requisiti.</h2><p>Il catalogo non contiene, al momento, uno strumento che superi tutti i filtri di budget, dimensione del team, mercato e pertinenza. Puoi rivedere i vincoli oppure descrivere meglio il processo: PROJECT-X non presenterà come vincitore un prodotto che non li rispetta.</p><button class="button button-primary" type="button" id="returnToCase">Rivedi il caso →</button></section>';
      }else{
        $("resultSummary").textContent="Non ho trovato una soluzione attendibile nel catalogo attuale.";
        $("clarifyMount").innerHTML='<section class="clarify-card"><span class="overline">DIAGNOSI INCOMPLETA</span><h2>Mi serve un dettaglio in più.</h2><p>Descrivi il passaggio concreto che vuoi migliorare, ad esempio cosa ricevi, cosa fai e quale risultato deve uscire.</p><button class="button button-primary" type="button" id="returnToCase">Modifica la descrizione →</button></section>';
      }
      return;
    }
    var label=need.label ? "Ho letto il problema come: "+need.label.toLowerCase()+". " : "";
    $("resultSummary").textContent=label+"La scelta è stata ordinata per aderenza al caso, funzionalità e vincoli dichiarati. Non per convenienza commerciale.";
    renderDecision(result,tool,answers);
    renderExecution(result,tool,answers);
    renderDetails(result,tool);
  }

  async function runAnalysis(){
    var problem=text($("quickProblem").value);
    if(problem.length<12){
      goStep(1);
      showFormMessage("Scrivi almeno una frase: mi serve capire quale attività vuoi migliorare.");
      $("quickProblem").focus();
      return;
    }
    if(!E || typeof E.analyzeAnswers!=="function"){
      goStep(1);
      showFormMessage("Il motore decisionale non è disponibile. Ricarica la pagina e riprova.");
      return;
    }
    state.answers=collectAnswers();
    saveCase();
    setView("loading");
    $("loadingText").textContent="Sto individuando il problema, verificando i vincoli e confrontando gli strumenti.";
    await new Promise(function(resolve){window.setTimeout(resolve,240);});
    try{
      state.result=E.analyzeAnswers(state.answers,null);
      if(!state.result) throw new Error("Il motore non ha restituito un risultato.");
      renderResults(state.result);
      setView("results");
      var chosen=primaryOf(state.result);
      if(chosen){
        track("analysis_complete",{primary:toolName(chosen),fit:scoreOf(chosen),refined:state.refineCount>0});
      }else{
        track("analysis_needs_clarification",{
          diagnosis:state.result.needInterpretation&&state.result.needInterpretation.id||"unclassified",
          confidence:state.result.needInterpretation&&state.result.needInterpretation.confidence||0,
          refined:state.refineCount>0
        });
      }
    }catch(error){
      console.error("[PROJECT-X] analysis error",error);
      setView("home");
      goStep(1);
      showFormMessage("Non sono riuscito a completare il confronto. Controlla la descrizione e riprova.");
    }
  }

  function startOver(){
    state.step=1;state.goals=[];state.businessType="";state.teamSize="";state.budget="";
    state.automationLevel="";state.techLevel="";state.selectedTools=[];state.result=null;state.answers=null;state.refineCount=0;
    $("quickProblem").value="";
    $("toolSearch").value="";
    try{localStorage.removeItem(STORAGE_KEY);}catch(error){}
    updateSelections();updateCharCount();goStep(1);setView("home");showFormMessage("");
  }
  function editCase(){
    if(state.answers){
      $("quickProblem").value=state.answers.painPoint||$("quickProblem").value;
    }
    updateSelections();updateCharCount();goStep(1);setView("home");
  }
  function reportText(){
    var result=state.result,tool=primaryOf(result),answers=state.answers||{};
    if(!tool) return "PROJECT-X — Analisi\n"+text(answers.painPoint);
    return [
      "PROJECT-X — DECISIONE",
      "Problema: "+(answers.painPoint||"—"),
      "Scelta principale: "+toolName(tool),
      "Aderenza al bisogno: "+scoreOf(tool)+"%",
      "Categoria: "+(tool.category||"—"),
      "Strumenti già utilizzati: "+((answers.existingTools||[]).join(", ")||"Non indicati"),
      "Budget dichiarato: "+(answers.budget||"Non indicato"),
      "Prossimo passo: configurare un solo processo, testarlo su casi reali e misurare tempo, errori e passaggi manuali.",
      "Nota: la percentuale misura l’aderenza stimata al bisogno descritto. Le commissioni commerciali non incidono sulla graduatoria."
    ].join("\n");
  }
  async function copyDecision(){
    try{
      await navigator.clipboard.writeText(reportText());
      showToast("Decisione copiata.");
    }catch(error){
      showToast("Copia non disponibile in questo browser.");
    }
  }

  function openImplementationGuide(){
    var tool=primaryOf(state.result);
    if(!tool){ showToast("Completa prima l’analisi per aprire la guida."); return; }
    window.location.href=guideUrl(tool);
  }

  function openLead(){
    $("leadModal").hidden=false;
    $("leadMessage").textContent="";
    window.setTimeout(function(){$("leadName").focus();},30);
  }
  function closeLead(){ $("leadModal").hidden=true; }
  async function sendLead(event){
    event.preventDefault();
    var name=text($("leadName").value);
    var email=text($("leadEmail").value);
    if(!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !$("leadConsent").checked){
      $("leadMessage").textContent="Inserisci nome, email valida e conferma il consenso per questa richiesta.";
      return;
    }
    var result=state.result,tool=primaryOf(result),answers=state.answers||{};
    var button=$("sendLead");
    button.disabled=true;
    button.textContent="Invio in corso…";
    $("leadMessage").textContent="";
    try{
      var response=await fetch("/api/lead",{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          name:name,email:email,intent:"implementation",source:"PROJECT-X 2026",
          painPoint:answers.painPoint||"",
          report:{
            mode:"guided-decision",
            primary:toolName(tool),
            compatibility:scoreOf(tool),
            stack:(result && result.stack || []).map(toolName),
            monthlyValue:0,annualValue:0,
            businessType:answers.businessType||"",
            budget:answers.budget||"",
            painPoint:answers.painPoint||""
          }
        })
      });
      var data=await response.json().catch(function(){return {};});
      if(response.ok && data && data.success){
        $("leadMessage").textContent=data.configured===false
          ? "La richiesta non è stata salvata: il canale automatico di contatto non è configurato. Copia la decisione e riprova più avanti."
          : "Richiesta inviata. Grazie: ti ricontatteremo in merito a questa analisi.";
        track("lead_submit",{intent:"implementation",primary:toolName(tool)});
        showToast("Richiesta elaborata.");
      }else{
        $("leadMessage").textContent="Invio non riuscito. Riprova più tardi.";
      }
    }catch(error){
      $("leadMessage").textContent="Connessione non riuscita. Riprova più tardi.";
    }finally{
      button.disabled=false;
      button.textContent="Invia richiesta →";
    }
  }

  function bind(){
    var promptExamples=document.querySelector(".prompt-examples");
    if(promptExamples){
      promptExamples.addEventListener("click",function(event){
        var button=event.target.closest("[data-example]");
        if(!button)return;
        $("quickProblem").value=button.getAttribute("data-example")||"";
        updateCharCount();
        saveCase();
        showFormMessage("");
        $("quickProblem").focus();
        $("quickProblem").setSelectionRange($("quickProblem").value.length,$("quickProblem").value.length);
      });
    }
    $("quickProblem").addEventListener("input",function(){
      updateCharCount();saveCase();showFormMessage("");
    });
    $("goalChoices").addEventListener("click",function(event){
      var button=event.target.closest("[data-goal]");
      if(!button) return;
      var goal=button.getAttribute("data-goal");
      if(state.goals.indexOf(goal)>=0) state.goals=state.goals.filter(function(item){return item!==goal;});
      else if(state.goals.length<3) state.goals.push(goal);
      else showFormMessage("Puoi indicare al massimo tre obiettivi: scegli quelli davvero prioritari.");
      updateSelections();saveCase();
    });
    [
      ["businessChoices","data-business","businessType"],
      ["teamChoices","data-team","teamSize"],
      ["budgetChoices","data-budget","budget"],
      ["automationChoices","data-automation","automationLevel"],
      ["techChoices","data-tech","techLevel"]
    ].forEach(function(binding){
      $(binding[0]).addEventListener("click",function(event){
        var button=event.target.closest("["+binding[1]+"]");
        if(!button) return;
        var value=button.getAttribute(binding[1]);
        state[binding[2]]=state[binding[2]]===value?"":value;
        updateSelections();saveCase();
      });
    });
    $("toolSearch").addEventListener("input",renderToolOptions);
    $("toolResults").addEventListener("click",function(event){
      var button=event.target.closest("[data-tool-id]");
      if(!button) return;
      var id=button.getAttribute("data-tool-id");
      if(state.selectedTools.indexOf(id)>=0) state.selectedTools=state.selectedTools.filter(function(item){return item!==id;});
      else if(state.selectedTools.length<8) state.selectedTools.push(id);
      updateToolSearch();saveCase();
    });
    $("selectedTools").addEventListener("click",function(event){
      var button=event.target.closest("[data-remove-tool]");
      if(!button) return;
      var id=button.getAttribute("data-remove-tool");
      state.selectedTools=state.selectedTools.filter(function(item){return item!==id;});
      updateToolSearch();saveCase();
    });
    $("analyzeNow").addEventListener("click",function(){runAnalysis();});
    $("toStep2").addEventListener("click",function(){if(text($("quickProblem").value).length<12){showFormMessage("Prima descrivi il problema in almeno una frase.");$("quickProblem").focus();return;}goStep(2);});
    $("backTo1").addEventListener("click",function(){goStep(1);});
    $("analyzeFrom2").addEventListener("click",function(){runAnalysis();});
    $("toStep3").addEventListener("click",function(){goStep(3);});
    $("backTo2").addEventListener("click",function(){goStep(2);});
    $("analyzeFrom3").addEventListener("click",function(){runAnalysis();});
    $("editCase").addEventListener("click",editCase);
    $("newCase").addEventListener("click",startOver);
    $("copyDecision").addEventListener("click",copyDecision);
    $("implementationBtn").addEventListener("click",openImplementationGuide);
    $("closeLead").addEventListener("click",closeLead);
    $("cancelLead").addEventListener("click",closeLead);
    $("leadModal").addEventListener("click",function(event){if(event.target===$("leadModal"))closeLead();});
    document.addEventListener("keydown",function(event){
      if(event.key==="Escape" && $("leadModal") && !$("leadModal").hidden) closeLead();
    });
    $("leadForm").addEventListener("submit",sendLead);
    $("clarifyMount").addEventListener("click",function(event){
      var button=event.target.closest("[data-refine]");
      if(!button) return;
      var option=REFINE_CHOICES[Number(button.getAttribute("data-refine"))];
      if(!option) return;
      var current=text($("quickProblem").value);
      $("quickProblem").value=current+" "+option.text;
      state.goals=[option.goal];
      state.refineCount++;
      updateSelections();updateCharCount();saveCase();
      runAnalysis();
    });
    $("clarifyMount").addEventListener("click",function(event){
      if(event.target && event.target.id==="returnToCase") editCase();
    });
  }

  function boot(){
    if(!$("quickProblem")) return;
    bind();
    restoreCase();
    updateSelections();
    updateCharCount();
    goStep(1);
    setView("home");
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot,{once:true});
  else boot();
})();