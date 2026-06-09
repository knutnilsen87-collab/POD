import { Brain, CheckCircle2, ClipboardList, Code2, Database, Lightbulb, Music2, Network, ShieldCheck, Sparkles, Workflow } from "lucide-react";
import type { FormEvent } from "react";
import {
  getMissionDecision,
  getMissionSuggestedActions,
  missionAreas,
  type MissionArea,
  type MissionControlState,
} from "./missionControl";

interface MissionControlPageProps {
  state: MissionControlState;
  onSelectArea: (area: MissionArea) => void;
  onStartSession: (presetId: string) => void;
  onQueueWorkflow: (workflowId: string, confirmed?: boolean) => void;
  onCaptureMemory: (title: string, note: string) => void;
}

const areaIcons: Record<MissionArea, typeof Sparkles> = {
  home: Sparkles,
  music: Music2,
  development: Code2,
  ai: Brain,
  whiteboard: Lightbulb,
  business: ClipboardList,
  infrastructure: Network,
};

export function MissionControlPage({ state, onSelectArea, onStartSession, onQueueWorkflow, onCaptureMemory }: MissionControlPageProps) {
  const suggestedActions = getMissionSuggestedActions(state);
  const activeWorkflow = state.workflows.find((workflow) => workflow.id === state.context.currentMode) ?? suggestedActions[0];
  const recentLog = state.commandLog.slice(0, 5);

  function handleMemorySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    onCaptureMemory(String(data.get("title") ?? ""), String(data.get("note") ?? ""));
    form.reset();
  }

  return (
    <section className="mission-control" aria-label="Mission Control">
      <header className="mission-hero">
        <div>
          <span className="eyebrow">Mission Control</span>
          <h2>Hva bør jeg gjøre akkurat nå?</h2>
          <p>{getMissionDecision(state)}</p>
          <div className="mission-context-strip" aria-label="Current context">
            <span>Project: {state.context.currentProject}</span>
            <span>Mode: {labelMode(state.context.currentMode)}</span>
            <span>Workflow: {state.context.lastWorkflow}</span>
          </div>
        </div>
        <div className="mission-answer-card">
          <span>Decision in under 3 seconds</span>
          <strong>{activeWorkflow?.primaryAction ?? "Start a session to set context."}</strong>
        </div>
      </header>

      <nav className="mission-area-grid" aria-label="Mission Control areas">
        {missionAreas.map((area) => {
          const Icon = areaIcons[area.id];
          return (
            <button type="button" key={area.id} className={state.activeArea === area.id ? "mission-area-button active" : "mission-area-button"} onClick={() => onSelectArea(area.id)}>
              <Icon size={18} />
              <span>{area.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mission-layout">
        <main className="mission-main">
          <section className="mission-section">
            <div className="section-heading-row">
              <div>
                <span className="eyebrow">Start Session</span>
                <h3>Velg arbeidsmodus</h3>
              </div>
              <span className="status-pill">Context Engine active</span>
            </div>
            <div className="mission-session-grid">
              {state.sessionPresets.map((preset) => (
                <button type="button" key={preset.id} className="mission-session-button" onClick={() => onStartSession(preset.id)}>
                  <strong>{preset.name}</strong>
                  <span>{labelMode(preset.mode)}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="mission-section">
            <div className="section-heading-row">
              <div>
                <span className="eyebrow">Suggested Actions</span>
                <h3>Prioritert neste handling</h3>
              </div>
              <span className="status-pill">Max two taps</span>
            </div>
            <div className="mission-action-list">
              {suggestedActions.map((workflow) => (
                <article key={workflow.workflowId} className="mission-action-card">
                  <div>
                    <span className={`mission-risk risk-${workflow.riskLevel}`}>{workflow.riskLevel}</span>
                    <h4>{workflow.title}</h4>
                    <p>{workflow.suggestedNext}</p>
                  </div>
                  <button type="button" className={workflow.requiresConfirmation ? "mission-confirm-button" : "primary"} onClick={() => onQueueWorkflow(workflow.workflowId, !workflow.requiresConfirmation)}>
                    {workflow.requiresConfirmation ? <ShieldCheck size={16} /> : <Workflow size={16} />}
                    {workflow.requiresConfirmation ? "Request confirm" : "Queue"}
                  </button>
                </article>
              ))}
            </div>
          </section>

          <section className="mission-section">
            <div className="section-heading-row">
              <div>
                <span className="eyebrow">Mission Memory</span>
                <h3>Fang ideer og beslutninger</h3>
              </div>
              <span className="status-pill">{state.memory.length} saved</span>
            </div>
            <form className="mission-memory-form" onSubmit={handleMemorySubmit}>
              <input name="title" placeholder="Kort tittel" aria-label="Mission memory title" />
              <input name="note" placeholder="Notat, idé eller beslutning" aria-label="Mission memory note" />
              <button type="submit">
                <Lightbulb size={16} /> Capture
              </button>
            </form>
            <ul className="mission-memory-list">
              {state.memory.slice(0, 4).map((memory) => (
                <li key={memory.id}>
                  <strong>{memory.title}</strong>
                  <span>{memory.contextProject} - {memory.workflowId}</span>
                </li>
              ))}
              {!state.memory.length && <li>No mission memory captured yet.</li>}
            </ul>
          </section>
        </main>

        <aside className="mission-side">
          <section className="mission-section compact">
            <span className="eyebrow">Windows Agent</span>
            <h3>Security Contract</h3>
            <dl className="mission-agent-list">
              <div>
                <dt>API token</dt>
                <dd>{state.agentPolicy.apiTokenStatus}</dd>
              </div>
              <div>
                <dt>Confirm from</dt>
                <dd>{state.agentPolicy.confirmationRequiredFrom}</dd>
              </div>
              <div>
                <dt>Allowlist</dt>
                <dd>{state.agentPolicy.allowlist.length} actions</dd>
              </div>
              <div>
                <dt>Persistence</dt>
                <dd>{state.agentPolicy.persistenceTarget}</dd>
              </div>
            </dl>
          </section>

          <section className="mission-section compact">
            <span className="eyebrow">Command Log</span>
            <h3>Audit trail</h3>
            <ol className="mission-command-log">
              {recentLog.map((entry) => (
                <li key={entry.id} className={`log-${entry.status}`}>
                  <CheckCircle2 size={14} />
                  <div>
                    <strong>{entry.label}</strong>
                    <span>{entry.workflowId} - {entry.status}</span>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="mission-section compact">
            <span className="eyebrow">Architecture</span>
            <h3>Integration path</h3>
            <div className="mission-architecture">
              <span>Raspberry Pi Dashboard</span>
              <span>API Layer</span>
              <span>Windows Agent</span>
              <span>Workflows</span>
              <span><Database size={14} /> SQLite contract</span>
              <span>Command Log</span>
            </div>
          </section>
        </aside>
      </div>
    </section>
  );
}

function labelMode(mode: string): string {
  return mode.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}
