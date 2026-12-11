"use client";

import { FormEvent, useEffect, useState } from "react";

type Agent = {
  id: string;
  name: string;
  role: string;
  color: string;
  enabled: boolean;
};

type Message = {
  agent: string;
  role: string;
  content: string;
  color?: string;
};

const defaults: Agent[] = [
  { id: "planner", name: "Planner", role: "Rozhoduje o postupu a rozdeli ukoly", color: "#7c9cff", enabled: true },
  { id: "researcher", name: "Researcher", role: "Sbira fakta, moznosti a rizika", color: "#a78bfa", enabled: true },
  { id: "writer", name: "Writer", role: "Zpracuje vystup v prehlednou formu", color: "#38bdf8", enabled: true },
];

export default function Home() {
  const [agents, setAgents] = useState<Agent[]>(defaults);
  const [task, setTask] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [running, setRunning] = useState(false);
  const [provider, setProvider] = useState("demo");

  useEffect(() => {
    const saved = localStorage.getItem("agent-team-agents");
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Agent[];
        window.setTimeout(() => setAgents(parsed), 0);
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("agent-team-agents", JSON.stringify(agents));
  }, [agents]);

  async function runTeam(event: FormEvent) {
    event.preventDefault();
    if (!task.trim() || running) return;
    const submittedTask = task.trim();
    setRunning(true);
    setMessages([]);

    try {
      const activeAgents = agents.filter((agent) => agent.enabled);
      if (!activeAgents.length) throw new Error("Musí být aktivní alespoň jeden agent.");
      setProvider("demo");
      setMessages(activeAgents.map((agent) => ({
        agent: agent.name,
        role: agent.role,
        color: agent.color,
        content: demoResponse(agent.id, submittedTask),
      })));
    } catch (error) {
      setMessages([{ agent: "System", role: "Chyba", content: error instanceof Error ? error.message : "Spusteni se nezdařilo." }]);
    } finally {
      setRunning(false);
    }
  }

  function toggleAgent(id: string) {
    setAgents((current) => current.map((agent) => agent.id === id ? { ...agent, enabled: !agent.enabled } : agent));
  }

  function addAgent() {
    setAgents((current) => [
      ...current,
      { id: `agent-${Date.now()}`, name: `Agent ${current.length + 1}`, role: "Specialni ukol a kontrola kvality", color: "#34d399", enabled: true },
    ]);
  }

  return (
    <main style={{ minHeight: "100vh", display: "grid", gridTemplateColumns: "252px minmax(0, 1fr) 320px" }}>
      <aside style={{ borderRight: "1px solid #202430", padding: "20px 16px", background: "#0d1017" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 28 }}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: "#6178ff", display: "grid", placeItems: "center", fontWeight: 800 }}>A</div>
          <strong>Agent Team</strong>
        </div>
        <button onClick={() => { setTask(""); setMessages([]); }} style={newTaskStyle}>+ Nový úkol</button>
        <div style={{ marginTop: 26 }}>
          <div style={{ color: "#858b9b", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 10 }}>Tým</div>
          {agents.map((agent) => (
            <div key={agent.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 4px" }}>
              <button onClick={() => toggleAgent(agent.id)} title={agent.enabled ? "Vypnout agenta" : "Zapnout agenta"} style={{ width: 30, height: 30, border: 0, borderRadius: "50%", background: agent.enabled ? agent.color : "#303441", color: "#090b10", fontWeight: 800 }}>
                {agent.name[0]}
              </button>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700 }}>{agent.name}</div>
                <div style={{ color: "#767d8d", fontSize: 11, marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{agent.role}</div>
              </div>
            </div>
          ))}
          <button onClick={addAgent} style={{ width: "100%", marginTop: 8, border: "1px dashed #303642", borderRadius: 8, background: "transparent", color: "#9da4b5", padding: "9px" }}>+ Přidat agenta</button>
        </div>
      </aside>

      <section style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <header style={{ height: 72, borderBottom: "1px solid #202430", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 28px" }}>
          <div>
            <div style={{ fontWeight: 750 }}>Pracovní prostor</div>
            <div style={{ color: "#7e8595", fontSize: 12, marginTop: 4 }}>{agents.filter((agent) => agent.enabled).length} aktivních agentů</div>
          </div>
          <div style={{ color: "#7e8595", fontSize: 12, border: "1px solid #282d39", borderRadius: 999, padding: "7px 10px" }}>
            {provider === "ollama" ? "● Ollama" : "○ Demo režim"}
          </div>
        </header>

        <div style={{ flex: 1, padding: "28px", overflowY: "auto" }}>
          {messages.length === 0 ? (
            <div style={{ maxWidth: 720, margin: "20vh auto 0", textAlign: "center" }}>
              <div style={{ width: 54, height: 54, borderRadius: 16, background: "#171c28", display: "grid", placeItems: "center", margin: "0 auto 18px", color: "#7c9cff", fontSize: 24 }}>✦</div>
              <h1 style={{ margin: 0, fontSize: 30, letterSpacing: "-0.04em" }}>Co má tým udělat?</h1>
              <p style={{ color: "#858b9b", marginTop: 10 }}>Zadej úkol a agenti připraví postup, fakta i finální výstup.</p>
            </div>
          ) : (
            <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", flexDirection: "column", gap: 14 }}>
              {messages.map((message, index) => (
                <article key={index} style={{ border: "1px solid #242936", background: "#11151e", borderRadius: 14, padding: "18px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 9, marginBottom: 10 }}>
                    <span style={{ width: 28, height: 28, borderRadius: "50%", background: message.color || "#6178ff", color: "#090b10", display: "grid", placeItems: "center", fontWeight: 800, fontSize: 12 }}>{message.agent[0]}</span>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 800 }}>{message.agent}</div>
                      <div style={{ color: "#7e8595", fontSize: 11 }}>{message.role}</div>
                    </div>
                  </div>
                  <div style={{ color: "#cfd4df", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>{message.content}</div>
                </article>
              ))}
            </div>
          )}
        </div>

        <form onSubmit={runTeam} style={{ borderTop: "1px solid #202430", padding: "16px 28px 20px" }}>
          <div style={{ maxWidth: 760, margin: "0 auto", display: "flex", gap: 10 }}>
            <textarea
              value={task}
              onChange={(event) => setTask(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Popiš úkol pro tým..."
              rows={2}
              style={{ flex: 1, resize: "none", borderRadius: 12, border: "1px solid #303642", background: "#11151e", color: "#edf0f7", padding: "13px 14px", outline: "none" }}
            />
            <button type="submit" disabled={running || !task.trim()} style={{ alignSelf: "stretch", width: 48, borderRadius: 12, border: 0, background: running ? "#303642" : "#6178ff", color: "white", fontSize: 18 }}>{running ? "…" : "↑"}</button>
          </div>
        </form>
      </section>

      <aside style={{ borderLeft: "1px solid #202430", background: "#0d1017", padding: 20 }}>
        <div style={{ color: "#858b9b", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 14 }}>Aktivita</div>
        {messages.length === 0 ? (
          <p style={{ color: "#697184", fontSize: 13, lineHeight: 1.6 }}>Zatím žádná spuštění.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {messages.map((message, index) => (
              <div key={index} style={{ display: "flex", gap: 9, alignItems: "center", color: "#aab1bf", fontSize: 13 }}>
                <span style={{ width: 7, height: 7, borderRadius: "50%", background: message.color || "#6178ff" }} />
                {message.agent} dokončil úkol
              </div>
            ))}
          </div>
        )}
      </aside>
    </main>
  );
}

function demoResponse(id: string, task: string) {
  if (id === "planner") {
    return `Plan pro úkol „${task}“:\n\n1. Upřesnit požadovaný výsledek a kritéria kvality\n2. Rozdělit práci na malé ověřitelné části\n3. Vypracovat první verzi a zkontrolovat chyby\n4. Zopakovat podle výsledků kontroly\n\nDoporučené pořadí: nejprve cíle, potom práce, nakonec finální kontrola.`;
  }
  if (id === "researcher") {
    return `Před zahájením realizace je potřeba ověřit:\n\n• Co přesně je vstup a výstup\n• Časové, rozpočtové a technické omezení\n• Možná rizika a kritéria měření\n• Jak poznáme dokončený výsledek\n\nPro úkol „${task}“ navrhuji nejprve vytvořit malý příklad a následně ho rozšířit.`;
  }
  if (id === "writer") {
    return `Výsledek může být uspořádán takto:\n\n**Cíl**\nShrnutí toho, co má být hotové.\n\n**Postup**\nKrátké kroky s konkrétními výstupy.\n\n**Kontrola**\nPřehled očekávaného výsledku a případných rizik.\n\nPůvodní zadání: „${task}“`;
  }
  return `Kontrolní přístup k úkolu „${task}“:\n\n• Výstup musí být jednoznačný a použitelný\n• Každý krok musí mít ověřitelný výsledek\n• Chybějící informace musí být jasně označené\n• Finální verze musí být stručná`;
}

const newTaskStyle = {
  width: "100%",
  border: "1px solid #303642",
  borderRadius: 8,
  background: "#151925",
  color: "#dfe4ef",
  padding: "10px 12px",
  textAlign: "left" as const,
};
