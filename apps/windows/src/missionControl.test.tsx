import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { MissionControlPage } from "./MissionControlPage";
import {
  captureMissionMemory,
  createInitialMissionControlState,
  getMissionDecision,
  getMissionSuggestedActions,
  queueMissionWorkflow,
  selectMissionArea,
  startMissionSession,
} from "./missionControl";

const now = "2026-06-08T18:57:00.000Z";

describe("Mission Control engine", () => {
  it("creates current context, workflows, sessions, agent policy, memory, and command log", () => {
    const state = createInitialMissionControlState(now);

    expect(state.context.currentProject).toBe("No active session");
    expect(state.context.lastWorkflow).toBe("mc.workflow.main-projects");
    expect(state.workflows.map((workflow) => workflow.workflowId)).toContain("mc.workflow.security-status");
    expect(state.sessionPresets.map((preset) => preset.name)).toEqual(["Echo Groove", "ProPokerTV", "BUXPuzzle", "West Security"]);
    expect(state.agentPolicy.allowlist).toContain("request_confirmation");
    expect(state.commandLog[0]?.label).toBe("Mission Control initialized");
    expect(getMissionDecision(state)).toContain("Start the session");
  });

  it("starts sessions and updates context with workflowId", () => {
    const state = startMissionSession(createInitialMissionControlState(now), "propokertv", "2026-06-08T19:00:00.000Z");

    expect(state.activeArea).toBe("development");
    expect(state.context.currentProject).toBe("ProPokerTV");
    expect(state.context.currentMode).toBe("development_mode");
    expect(state.context.lastWorkflow).toBe("mc.workflow.development-mode");
    expect(state.commandLog[0]?.label).toBe("Start Session: ProPokerTV");
  });

  it("requires confirmation for high-risk Windows Agent workflows", () => {
    const state = queueMissionWorkflow(createInitialMissionControlState(now), "mc.workflow.security-status", false, "2026-06-08T19:01:00.000Z");
    const confirmed = queueMissionWorkflow(state, "mc.workflow.security-status", true, "2026-06-08T19:02:00.000Z");

    expect(state.commandLog[0]?.status).toBe("blocked");
    expect(state.commandLog[0]?.confirmationRequired).toBe(true);
    expect(confirmed.commandLog[0]?.status).toBe("queued");
    expect(confirmed.commandLog[0]?.confirmed).toBe(true);
  });

  it("captures mission memory and keeps suggested actions adaptive", () => {
    const selected = selectMissionArea(createInitialMissionControlState(now), "music", "2026-06-08T19:03:00.000Z");
    const remembered = captureMissionMemory(selected, "Hook idea", "Use the Echo Groove chorus as a motif.", "2026-06-08T19:04:00.000Z");

    expect(selected.context.currentMode).toBe("studio_mode");
    expect(getMissionSuggestedActions(selected)[0]?.workflowId).toBe("mc.workflow.studio-mode");
    expect(remembered.memory[0]?.title).toBe("Hook idea");
    expect(remembered.commandLog[0]?.workflowId).toBe("mc.workflow.capture-idea");
  });
});

describe("MissionControlPage", () => {
  it("renders the full touch-first Mission Control surface", () => {
    const markup = renderToStaticMarkup(
      <MissionControlPage
        state={createInitialMissionControlState(now)}
        onSelectArea={vi.fn()}
        onStartSession={vi.fn()}
        onQueueWorkflow={vi.fn()}
        onCaptureMemory={vi.fn()}
      />,
    );

    expect(markup).toContain("Hva bør jeg gjøre akkurat nå?");
    expect(markup).toContain("Home");
    expect(markup).toContain("Music");
    expect(markup).toContain("Development");
    expect(markup).toContain("AI");
    expect(markup).toContain("Whiteboard");
    expect(markup).toContain("Business");
    expect(markup).toContain("Infrastructure");
    expect(markup).toContain("Echo Groove");
    expect(markup).toContain("Windows Agent");
    expect(markup).toContain("Command Log");
    expect(markup).toContain("SQLite contract");
  });
});
