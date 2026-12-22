<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="theme-color" content="#0f172a" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="Asistente WDL" />
  <title>Asistente de WDL</title>
  <link rel="manifest" href="./manifest.json" />
  <link rel="icon" type="image/png" sizes="192x192" href="./icons/icon-192.png" />
  <link rel="apple-touch-icon" href="./icons/icon-192.png" />
  <style>
    :root {
      --bg: #f8fafc;
      --card: #ffffff;
      --text: #0f172a;
      --muted: #64748b;
      --border: #e2e8f0;
      --primary: #0284c7;
      --primary-fg: #ffffff;
      --secondary: #f1f5f9;
      --warn: #d97706;
      --err: #dc2626;
      --ok: #16a34a;
      --wa: #25d366;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #0b1220;
        --card: #111b2e;
        --text: #f1f5f9;
        --muted: #94a3b8;
        --border: #1e293b;
        --primary: #38bdf8;
        --primary-fg: #082f49;
        --secondary: #1e293b;
        --warn: #fbbf24;
        --err: #f87171;
        --ok: #4ade80;
        --wa: #22c55e;
      }
    }
    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    html, body { margin: 0; padding: 0; height: 100%; background: var(--bg); color: var(--text); font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
    .app { display: flex; flex-direction: column; height: 100dvh; max-width: 640px; margin: 0 auto; }
    header {
      padding: calc(12px + env(safe-area-inset-top)) 16px 12px;
      background: var(--card);
      border-bottom: 1px solid var(--border);
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
    }
    .brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .brand img { width: 34px; height: 34px; border-radius: 9px; flex-shrink: 0; }
    .brand h1 { margin: 0; font-size: 15px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .brand p { margin: 0; font-size: 12px; color: var(--muted); }
    .btn-pill {
      padding: 6px 11px; border-radius: 999px; border: 1px solid var(--border);
      background: var(--secondary); color: var(--text); font-size: 12px; font-weight: 600; cursor: pointer;
    }
    .btn-wa {
      background: var(--wa); color: #052e16; border: none; border-radius: 8px;
      padding: 5px 10px; font-size: 11px; font-weight: 700; cursor: pointer;
      display: inline-flex; align-items: center; gap: 4px; margin-top: 6px;
    }
    main { flex: 1; overflow-y: auto; padding: 14px 16px; }
    .tab-panel { display: none; height: 100%; flex-direction: column; gap: 12px; }
    .tab-panel.active { display: flex; }

    /* Chat */
    .chat-box { flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; padding-bottom: 6px; }
    .msg { max-width: 85%; padding: 10px 13px; border-radius: 14px; font-size: 14px; line-height: 1.45; white-space: pre-line; word-wrap: break-word; }
    .msg.user { align-self: flex-end; background: var(--primary); color: var(--primary-fg); border-bottom-right-radius: 4px; }
    .msg.bot { align-self: flex-start; background: var(--card); border: 1px solid var(--border); border-bottom-left-radius: 4px; }
    .msg.err { border-color: var(--err); color: var(--err); }
    .chips { display: flex; gap: 8px; overflow-x: auto; padding: 4px 0; scrollbar-width: none; }
    .chips::-webkit-scrollbar { display: none; }
    .chip {
      white-space: nowrap; padding: 6px 11px; border-radius: 999px;
      border: 1px solid var(--border); background: var(--card); color: var(--text); font-size: 12px; cursor: pointer;
    }
    .chat-form { display: flex; gap: 8px; align-items: center; padding-top: 6px; }
    input[type="text"], input[type="password"], input[type="url"], input[type="tel"], select, textarea {
      background: var(--card); color: var(--text); border: 1px solid var(--border);
      border-radius: 10px; padding: 10px 12px; font-size: 14px; outline: none; font-family: inherit;
    }
    input:focus, select:focus, textarea:focus { border-color: var(--primary); }
    .chat-form input { flex: 1; min-width: 0; }
    .btn-primary {
      background: var(--primary); color: var(--primary-fg); border: none; border-radius: 10px;
      padding: 10px 14px; font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .btn-icon {
      width: 40px; height: 40px; border-radius: 10px; border: 1px solid var(--border);
      background: var(--card); color: var(--text); display: flex; align-items: center; justify-content: center; cursor: pointer; flex-shrink: 0;
    }
    .btn-icon.recording { background: var(--err); color: #fff; border-color: var(--err); }
    .btn-icon.wa-icon { background: var(--wa); color: #052e16; border-color: var(--wa); }

    /* Cards & Tasks */
    .card { background: var(--card); border: 1px solid var(--border); border-radius: 14px; padding: 14px; }
    .progress-track { width: 100%; height: 8px; background: var(--secondary); border-radius: 999px; overflow: hidden; margin: 8px 0; }
    .progress-fill { height: 100%; background: var(--primary); transition: width 0.25s; }
    .task-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; }
    .task-item {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 11px 12px; background: var(--card); border: 1px solid var(--border); border-radius: 12px;
    }
    .task-item label { display: flex; align-items: center; gap: 10px; flex: 1; min-width: 0; cursor: pointer; font-size: 14px; }
    .task-item span.done { text-decoration: line-through; color: var(--muted); }
    .badge-high { font-size: 11px; font-weight: 700; color: var(--warn); background: rgba(245, 158, 11, 0.14); padding: 3px 8px; border-radius: 6px; }
    .del-btn { background: none; border: none; color: var(--muted); font-size: 16px; cursor: pointer; padding: 4px 6px; }

    /* Timer */
    .timer-big { font-size: 52px; font-weight: 700; font-variant-numeric: tabular-nums; text-align: center; margin: 16px 0 6px; }

    /* Bottom Nav */
    nav {
      display: grid; grid-template-columns: repeat(4, 1fr);
      background: var(--card); border-top: 1px solid var(--border);
      padding-bottom: env(safe-area-inset-bottom);
    }
    nav button {
      background: none; border: none; color: var(--muted); padding: 10px 4px;
      display: flex; flex-direction: column; align-items: center; gap: 4px; font-size: 12px; font-weight: 600; cursor: pointer;
    }
    nav button.active { color: var(--primary); }
    nav svg { width: 20px; height: 20px; }

    /* Modal */
    .modal { position: fixed; inset: 0; background: rgba(0,0,0,0.6); display: none; align-items: center; justify-content: center; padding: 16px; z-index: 50; }
    .modal.open { display: flex; }
    .modal-card { width: 100%; max-width: 400px; background: var(--card); border: 1px solid var(--border); border-radius: 16px; padding: 18px; display: flex; flex-direction: column; gap: 12px; max-height: 90dvh; overflow-y: auto; }
    .field-label { font-size: 12px; font-weight: 600; color: var(--muted); display: block; margin-bottom: 4px; }
  </style>
</head>
<body>
  <div class="app">
    <header>
      <div class="brand">
        <img src="./icons/icon-192.png" alt="Icono" />
        <div style="min-width:0;">
          <h1 id="header-greeting">Hola, WDL</h1>
          <p id="header-sub">Listo para actuar</p>
        </div>
      </div>
      <div style="display:flex;gap:6px;flex-shrink:0;">
        <button id="btn-install" class="btn-pill" style="display:none;">Instalar</button>
        <button id="btn-profile-modal" class="btn-pill">Perfil</button>
      </div>
    </header>

    <main>
      <!-- TAB 1: Asistente -->
      <section id="tab-chat" class="tab-panel active">
        <div id="chat-box" class="chat-box"></div>
        <div id="chips-bar" class="chips"></div>
        <form id="chat-form" class="chat-form">
          <button id="btn-voice" type="button" class="btn-icon" title="Dictar por voz" aria-label="Dictar por voz">
            <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" width="18" height="18"><path stroke-linecap="round" stroke-linejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/></svg>
          </button>
          <input id="chat-input" type="text" placeholder="Dime qué hacemos, WDL..." autocomplete="off" />
          <button id="btn-wa-send" type="button" class="btn-icon wa-icon" title="Enviar por WhatsApp" aria-label="Enviar por WhatsApp">
            <svg fill="currentColor" viewBox="0 0 24 24" width="20" height="20"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          </button>
          <button type="submit" class="btn-primary">Enviar</button>
        </form>
      </section>

      <!-- TAB 2: Tareas -->
      <section id="tab-tasks" class="tab-panel">
        <div id="goal-card" class="card" style="display:none;border-left:4px solid var(--primary);">
          <div style="font-size:11px;font-weight:700;color:var(--primary);text-transform:uppercase;letter-spacing:0.5px;">Meta de hoy</div>
          <div id="goal-text" style="font-size:14px;font-weight:600;margin-top:3px;"></div>
        </div>
        <div class="card">
          <div style="display:flex;justify-content:space-between;font-size:13px;font-weight:600;">
            <span>Progreso de hoy</span>
            <span id="pct-label">0%</span>
          </div>
          <div class="progress-track"><div id="pct-bar" class="progress-fill" style="width:0%"></div></div>
          <div id="pct-sub" style="font-size:12px;color:var(--muted);">0 de 0 completadas</div>
        </div>
        <form id="task-form" style="display:flex;gap:8px;">
          <input id="task-input" type="text" placeholder="Nueva tarea..." required style="flex:1;min-width:0;" />
          <select id="task-prio">
            <option value="normal">Normal</option>
            <option value="high">Urgente</option>
          </select>
          <button type="submit" class="btn-primary">+</button>
        </form>
        <ul id="task-list" class="task-list"></ul>
      </section>

      <!-- TAB 3: Enfoque -->
      <section id="tab-focus" class="tab-panel">
        <div class="card" style="text-align:center;padding:24px 16px;">
          <p style="margin:0;font-size:13px;color:var(--muted);">Temporizador de Enfoque</p>
          <div id="timer-display" class="timer-big">25:00</div>
          <p id="timer-msg" style="margin:0 0 18px;font-size:13px;color:var(--muted);">Sin distracciones</p>
          <div style="display:flex;justify-content:center;gap:10px;">
            <button id="btn-timer-start" class="btn-primary" style="min-width:110px;">Iniciar</button>
            <button id="btn-timer-reset" class="btn-pill" style="padding:10px 16px;">Reiniciar</button>
          </div>
        </div>
      </section>

      <!-- TAB 4: Notas -->
      <section id="tab-notes" class="tab-panel">
        <form id="note-form" style="display:flex;gap:8px;">
          <input id="note-input" type="text" placeholder="Escribe una nota rápida..." required style="flex:1;min-width:0;" />
          <button type="submit" class="btn-primary">Guardar</button>
        </form>
        <div id="notes-list" style="display:flex;flex-direction:column;gap:8px;"></div>
      </section>
    </main>

    <nav>
      <button type="button" data-tab="chat" class="active">
        <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/></svg>
        Asistente
      </button>
      <button type="button" data-tab="tasks">
        <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/></svg>
        Tareas
      </button>
      <button type="button" data-tab="focus">
        <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        Enfoque
      </button>
      <button type="button" data-tab="notes">
        <svg fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
        Notas
      </button>
    </nav>
  </div>

  <!-- Modal Perfil y Personalización -->
  <div id="modal-profile" class="modal">
    <form id="profile-form" class="modal-card">
      <h3 style="margin:0;font-size:16px;">Personalizar tu Asistente</h3>

      <div>
        <label class="field-label" for="prof-name">Tu nombre o apodo</label>
        <input id="prof-name" type="text" placeholder="WDL" style="width:100%;" />
      </div>

      <div>
        <label class="field-label" for="prof-wa">Número de WhatsApp por defecto (opcional, ej: 18095551234)</label>
        <input id="prof-wa" type="tel" placeholder="18095551234 (con código de país, sin +)" style="width:100%;" />
      </div>

      <div>
        <label class="field-label" for="prof-tone">Estilo de respuesta</label>
        <select id="prof-tone" style="width:100%;">
          <option value="cercano">Cercano y motivador</option>
          <option value="directo">Directo y al grano</option>
          <option value="formal">Formal y ejecutivo</option>
        </select>
      </div>

      <div>
        <label class="field-label" for="prof-chips">Comandos rápidos (separados por coma)</label>
        <textarea id="prof-chips" rows="2" style="width:100%;" placeholder="¿Qué tengo pendiente hoy?, ¿Qué hago primero?, Enviar tareas por WhatsApp"></textarea>
      </div>

      <div>
        <label class="field-label" for="ai-provider">Proveedor de IA</label>
        <select id="ai-provider" style="width:100%;">
          <option value="auto">Auto-detectar según la clave</option>
          <option value="gemini">Google Gemini (AIza... o AQ...)</option>
          <option value="groq">Groq (gsk_...)</option>
          <option value="openai">OpenAI (sk-...)</option>
          <option value="custom">API personalizada (URL propia)</option>
        </select>
      </div>

      <div id="custom-url-wrap" style="display:none;">
        <label class="field-label" for="ai-url">URL de tu API (compatible con OpenAI /chat/completions)</label>
        <input id="ai-url" type="url" placeholder="https://tu-api.com/v1/chat/completions" style="width:100%;" />
      </div>

      <div>
        <label class="field-label" for="ai-model">Modelo (opcional, déjalo vacío para usar el estándar)</label>
        <input id="ai-model" type="text" placeholder="Ej: gemini-2.5-flash, llama-3.3-70b-versatile" style="width:100%;" />
      </div>

      <div>
        <label class="field-label" for="ai-key">Tu Clave de API (acepta cualquier formato)</label>
        <input id="ai-key" type="password" placeholder="Pega cualquier API Key (vacío = Modo Local)" style="width:100%;" />
      </div>

      <div style="display:flex;justify-content:flex-end;gap:8px;padding-top:4px;">
        <button id="btn-prof-close" type="button" class="btn-pill">Cancelar</button>
        <button type="submit" class="btn-primary">Guardar cambios</button>
      </div>
    </form>
  </div>

  <script>
    const state = {
      name: localStorage.getItem('wdl_name') || 'WDL',
      waNumber: (localStorage.getItem('wdl_wa') || '').replace(/\D/g, ''),
      tone: localStorage.getItem('wdl_tone') || 'cercano',
      chips: (localStorage.getItem('wdl_chips') || '¿Qué tengo pendiente hoy?, ¿Qué hago primero?, Enviar tareas por WhatsApp')
        .split(',').map(s => s.trim()).filter(Boolean),
      provider: localStorage.getItem('wdl_provider') || 'auto',
      apiUrl: localStorage.getItem('wdl_api_url') || '',
      apiModel: localStorage.getItem('wdl_api_model') || '',
      apiKey: (localStorage.getItem('wdl_api_key') || '').trim(),
      tasks: JSON.parse(localStorage.getItem('wdl_tasks') || '[]'),
      notes: JSON.parse(localStorage.getItem('wdl_notes') || '[]')
    };

    const $ = id => document.getElementById(id);

    // Abrir WhatsApp con un texto
    function openWhatsApp(text) {
      const encoded = encodeURIComponent(text || '');
      const num = state.waNumber ? state.waNumber : '';
      const url = num ? `https://wa.me/${num}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    }

    // Navegación por pestañas
    document.querySelectorAll('nav button').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        $('tab-' + btn.dataset.tab).classList.add('active');
      });
    });

    // Encabezado y chips
    function renderHeaderAndChips() {
      $('header-greeting').textContent = `Hola, ${state.name}`;
      $('header-sub').textContent = state.apiKey ? 'IA conectada · WhatsApp listo' : 'Modo local · WhatsApp listo';
      const bar = $('chips-bar');
      bar.innerHTML = '';
      state.chips.forEach(txt => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.textContent = txt;
        b.onclick = () => {
          $('chat-input').value = txt;
          $('chat-form').dispatchEvent(new Event('submit'));
        };
        bar.appendChild(b);
      });
    }

    // Chat helpers (con botón de WhatsApp en cada respuesta del bot)
    function addMsg(text, who = 'bot', isErr = false, withWA = false) {
      const div = document.createElement('div');
      div.className = `msg ${who}` + (isErr ? ' err' : '');
      const content = document.createElement('div');
      content.textContent = text;
      div.appendChild(content);

      if (who === 'bot' && withWA && !isErr) {
        const waBtn = document.createElement('button');
        waBtn.type = 'button';
        waBtn.className = 'btn-wa';
        waBtn.textContent = 'Enviar por WhatsApp';
        waBtn.onclick = () => openWhatsApp(content.textContent);
        div.appendChild(waBtn);
      }

      $('chat-box').appendChild(div);
      $('chat-box').scrollTop = $('chat-box').scrollHeight;
      return { div, content };
    }

    // Botón verde de WhatsApp al lado del cuadro de texto
    $('btn-wa-send').addEventListener('click', () => {
      const txt = $('chat-input').value.trim();
      if (txt) {
        openWhatsApp(txt);
      } else {
        const pending = state.tasks.filter(t => !t.done).map(t => `• ${t.text}`).join('\n');
        const msg = pending ? `Hola, mis tareas pendientes:\n${pending}` : 'Hola, te escribo desde Asistente WDL.';
        openWhatsApp(msg);
      }
    });

    // Conexión universal a cualquier API
    async function askAnyAI(promptText) {
      const key = (state.apiKey || '').trim();
      if (!key) {
        const pending = state.tasks.filter(t => !t.done).length;
        return `Modo local: tienes ${pending} tarea(s) pendiente(s) y ${state.notes.length} nota(s). Para usar IA real, abre "Perfil" y pega tu clave de API.`;
      }

      let provider = state.provider;
      if (provider === 'auto') {
        if (key.startsWith('gsk_')) provider = 'groq';
        else if (key.startsWith('sk-')) provider = 'openai';
        else if (state.apiUrl) provider = 'custom';
        else provider = 'gemini';
      }

      const systemMsg = `Eres el asistente personal de ${state.name}. Responde en español con tono ${state.tone}, claro y práctico.`;

      if (provider === 'gemini') {
        const model = state.apiModel || 'gemini-2.5-flash';
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemMsg }] },
            contents: [{ role: 'user', parts: [{ text: promptText }] }]
          })
        });
        const data = await res.json();
        if (!res.ok || data.error) throw new Error((data.error && data.error.message) || `Error HTTP ${res.status}`);
        return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Sin respuesta de Gemini.';
      }

      const endpoint =
        provider === 'groq' ? 'https://api.groq.com/openai/v1/chat/completions' :
        provider === 'openai' ? 'https://api.openai.com/v1/chat/completions' :
        state.apiUrl.trim();

      if (!endpoint) throw new Error('Falta la URL de tu API personalizada en Perfil.');

      const model = state.apiModel ||
        (provider === 'groq' ? 'llama-3.3-70b-versatile' :
         provider === 'openai' ? 'gpt-4o-mini' : 'gpt-3.5-turbo');

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${key}`
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemMsg },
            { role: 'user', content: promptText }
          ]
        })
      });
      const data = await res.json();
      if (!res.ok || data.error) throw new Error((data.error && data.error.message) || `Error HTTP ${res.status}`);
      return data.choices?.[0]?.message?.content || 'Sin respuesta de la API.';
    }

    $('chat-form').addEventListener('submit', async e => {
      e.preventDefault();
      const text = $('chat-input').value.trim();
      if (!text) return;
      $('chat-input').value = '';
      addMsg(text, 'user');

      // Atajos directos para WhatsApp
      const low = text.toLowerCase();
      if (low.includes('enviar tareas por whatsapp')) {
        const pending = state.tasks.filter(t => !t.done).map(t => `• ${t.text}`).join('\n');
        const msg = pending ? `Mis tareas pendientes:\n${pending}` : 'No tengo tareas pendientes por ahora.';
        openWhatsApp(msg);
        addMsg('Abriendo WhatsApp con tus tareas pendientes.', 'bot', false, true);
        return;
      }
      if (low.startsWith('whatsapp:')) {
        const msg = text.slice(9).trim();
        openWhatsApp(msg);
        addMsg(`Abriendo WhatsApp con: "${msg}"`, 'bot', false, true);
        return;
      }

      const thinking = addMsg('Pensando...', 'bot');
      try {
        const reply = await askAnyAI(text);
        thinking.div.remove();
        addMsg(reply, 'bot', false, true);
      } catch (err) {
        thinking.div.classList.add('err');
        thinking.content.textContent = `Error de API: ${err.message}`;
      }
    });

    // Voz (Web Speech API)
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      const rec = new SpeechRec();
      rec.lang = 'es-DO';
      $('btn-voice').addEventListener('click', () => {
        $('btn-voice').classList.add('recording');
        rec.start();
      });
      rec.onresult = e => {
        $('chat-input').value = e.results[0][0].transcript;
      };
      rec.onend = () => $('btn-voice').classList.remove('recording');
      rec.onerror = () => $('btn-voice').classList.remove('recording');
    } else {
      $('btn-voice').style.display = 'none';
    }

    // Tareas
    function renderTasks() {
      const list = $('task-list');
      list.innerHTML = '';
      const total = state.tasks.length;
      const done = state.tasks.filter(t => t.done).length;
      const pct = total ? Math.round((done / total) * 100) : 0;
      $('pct-label').textContent = `${pct}%`;
      $('pct-bar').style.width = `${pct}%`;
      $('pct-sub').textContent = `${done} de ${total} completadas`;

      state.tasks.forEach((t, i) => {
        const li = document.createElement('li');
        li.className = 'task-item';
        const label = document.createElement('label');
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.checked = t.done;
        cb.onchange = () => {
          state.tasks[i].done = cb.checked;
          localStorage.setItem('wdl_tasks', JSON.stringify(state.tasks));
          renderTasks();
        };
        const span = document.createElement('span');
        span.textContent = t.text;
        if (t.done) span.className = 'done';
        label.append(cb, span);
        if (t.prio === 'high') {
          const badge = document.createElement('span');
          badge.className = 'badge-high';
          badge.textContent = 'Urgente';
          li.append(label, badge);
        } else {
          li.append(label);
        }
        const del = document.createElement('button');
        del.className = 'del-btn';
        del.textContent = '×';
        del.onclick = () => {
          state.tasks.splice(i, 1);
          localStorage.setItem('wdl_tasks', JSON.stringify(state.tasks));
          renderTasks();
        };
        li.appendChild(del);
        list.appendChild(li);
      });
    }

    $('task-form').addEventListener('submit', e => {
      e.preventDefault();
      const txt = $('task-input').value.trim();
      if (!txt) return;
      state.tasks.unshift({ text: txt, prio: $('task-prio').value, done: false });
      localStorage.setItem('wdl_tasks', JSON.stringify(state.tasks));
      $('task-input').value = '';
      renderTasks();
    });

    // Notas
    function renderNotes() {
      const box = $('notes-list');
      box.innerHTML = '';
      state.notes.forEach((n, i) => {
        const card = document.createElement('div');
        card.className = 'card';
        card.style.display = 'flex';
        card.style.justifyContent = 'space-between';
        card.style.alignItems = 'center';
        const p = document.createElement('span');
        p.textContent = n;
        const del = document.createElement('button');
        del.className = 'del-btn';
        del.textContent = '×';
        del.onclick = () => {
          state.notes.splice(i, 1);
          localStorage.setItem('wdl_notes', JSON.stringify(state.notes));
          renderNotes();
        };
        card.append(p, del);
        box.appendChild(card);
      });
    }

    $('note-form').addEventListener('submit', e => {
      e.preventDefault();
      const txt = $('note-input').value.trim();
      if (!txt) return;
      state.notes.unshift(txt);
      localStorage.setItem('wdl_notes', JSON.stringify(state.notes));
      $('note-input').value = '';
      renderNotes();
    });

    // Temporizador
    let timerSec = 25 * 60, timerId = null;
    function updateTimer() {
      const m = String(Math.floor(timerSec / 60)).padStart(2, '0');
      const s = String(timerSec % 60).padStart(2, '0');
      $('timer-display').textContent = `${m}:${s}`;
    }
    $('btn-timer-start').addEventListener('click', () => {
      if (timerId) {
        clearInterval(timerId); timerId = null;
        $('btn-timer-start').textContent = 'Iniciar';
      } else {
        $('btn-timer-start').textContent = 'Pausar';
        timerId = setInterval(() => {
          if (timerSec > 0) { timerSec--; updateTimer(); }
          else { clearInterval(timerId); timerId = null; $('btn-timer-start').textContent = 'Iniciar'; $('timer-msg').textContent = '¡Tiempo cumplido!'; }
        }, 1000);
      }
    });
    $('btn-timer-reset').addEventListener('click', () => {
      clearInterval(timerId); timerId = null; timerSec = 25 * 60;
      $('btn-timer-start').textContent = 'Iniciar'; $('timer-msg').textContent = 'Sin distracciones';
      updateTimer();
    });

    // Modal Perfil
    $('ai-provider').addEventListener('change', () => {
      $('custom-url-wrap').style.display = $('ai-provider').value === 'custom' ? 'block' : 'none';
    });

    $('btn-profile-modal').addEventListener('click', () => {
      $('prof-name').value = state.name;
      $('prof-wa').value = state.waNumber;
      $('prof-tone').value = state.tone;
      $('prof-chips').value = state.chips.join(', ');
      $('ai-provider').value = state.provider;
      $('ai-url').value = state.apiUrl;
      $('ai-model').value = state.apiModel;
      $('ai-key').value = state.apiKey;
      $('custom-url-wrap').style.display = state.provider === 'custom' ? 'block' : 'none';
      $('modal-profile').classList.add('open');
    });

    $('btn-prof-close').addEventListener('click', () => $('modal-profile').classList.remove('open'));

    $('profile-form').addEventListener('submit', e => {
      e.preventDefault();
      state.name = $('prof-name').value.trim() || 'WDL';
      state.waNumber = $('prof-wa').value.replace(/\D/g, '');
      state.tone = $('prof-tone').value;
      state.chips = $('prof-chips').value.split(',').map(s => s.trim()).filter(Boolean);
      state.provider = $('ai-provider').value;
      state.apiUrl = $('ai-url').value.trim();
      state.apiModel = $('ai-model').value.trim();
      state.apiKey = $('ai-key').value.trim();

      localStorage.setItem('wdl_name', state.name);
      localStorage.setItem('wdl_wa', state.waNumber);
      localStorage.setItem('wdl_tone', state.tone);
      localStorage.setItem('wdl_chips', state.chips.join(', '));
      localStorage.setItem('wdl_provider', state.provider);
      localStorage.setItem('wdl_api_url', state.apiUrl);
      localStorage.setItem('wdl_api_model', state.apiModel);
      localStorage.setItem('wdl_api_key', state.apiKey);

      $('modal-profile').classList.remove('open');
      renderHeaderAndChips();
      addMsg('Configuración guardada. ¡Ya puedes usar tu API y WhatsApp!', 'bot');
    });

    // Inicialización
    renderHeaderAndChips();
    renderTasks();
    renderNotes();
    addMsg(`¡Hola, ${state.name}! Toca "Perfil" para pegar cualquier clave de API o tu número de WhatsApp.`, 'bot');
  </script>
</body>
</html>
