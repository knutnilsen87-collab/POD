export type MissionArea = "home" | "music" | "development" | "ai" | "whiteboard" | "business" | "infrastructure";
export type MissionMode = "main_projects" | "studio_mode" | "development_mode" | "capture_idea" | "security_status";
export type MissionRiskLevel = "low" | "medium" | "high";

export interface MissionContext {
  currentProject: string;
  currentMode: MissionMode;
  lastWorkflow: string;
  lastActivity: string;
  sessionStart: string;
  updatedAt: string;
}

export interface MissionWorkflowTemplate {
  id: MissionMode;
  workflowId: string;
  title: string;
  area: MissionArea;
  riskLevel: MissionRiskLevel;
  requiresConfirmation: boolean;
  allowlist: string[];
  primaryAction: string;
  suggestedNext: string;
}

export interface MissionSessionPreset {
  id: string;
  name: string;
  project: string;
  mode: MissionMode;
  area: MissionArea;
  workflowId: string;
}

export interface MissionCommandLogEntry {
  id: string;
  workflowId: string;
  label: string;
  riskLevel: MissionRiskLevel;
  confirmationRequired: boolean;
  confirmed: boolean;
  status: "queued" | "blocked" | "completed";
  createdAt: string;
}

export interface MissionMemoryEntry {
  id: string;
  title: string;
  note: string;
  createdAt: string;
  contextProject: string;
  workflowId: string;
}

export interface MissionAgentPolicy {
  apiTokenStatus: "missing" | "configured";
  allowlist: string[];
  riskLevels: MissionRiskLevel[];
  confirmationRequiredFrom: MissionRiskLevel;
  commandLogTarget: "local_command_log";
  persistenceTarget: "browser_local_storage" | "sqlite_contract";
}

export interface MissionControlState {
  activeArea: MissionArea;
  context: MissionContext;
  workflows: MissionWorkflowTemplate[];
  sessionPresets: MissionSessionPreset[];
  commandLog: MissionCommandLogEntry[];
  memory: MissionMemoryEntry[];
  agentPolicy: MissionAgentPolicy;
}

export const missionAreas: Array<{ id: MissionArea; label: string }> = [
  { id: "home", label: "Home" },
  { id: "music", label: "Music" },
  { id: "development", label: "Development" },
  { id: "ai", label: "AI" },
  { id: "whiteboard", label: "Whiteboard" },
  { id: "business", label: "Business" },
  { id: "infrastructure", label: "Infrastructure" },
];

export const missionWorkflows: MissionWorkflowTemplate[] = [
  {
    id: "main_projects",
    workflowId: "mc.workflow.main-projects",
    title: "Main Projects",
    area: "home",
    riskLevel: "low",
    requiresConfirmation: false,
    allowlist: ["read_context", "open_project", "append_command_log"],
    primaryAction: "Choose the project with the clearest next move.",
    suggestedNext: "Review active projects and continue the one with least restart cost.",
  },
  {
    id: "studio_mode",
    workflowId: "mc.workflow.studio-mode",
    title: "Studio Mode",
    area: "music",
    riskLevel: "medium",
    requiresConfirmation: false,
    allowlist: ["read_context", "open_music_workspace", "append_command_log"],
    primaryAction: "Open the current music session and capture one concrete output.",
    suggestedNext: "Start Echo Groove and decide whether this is writing, arranging, or mixing.",
  },
  {
    id: "development_mode",
    workflowId: "mc.workflow.development-mode",
    title: "Development Mode",
    area: "development",
    riskLevel: "medium",
    requiresConfirmation: false,
    allowlist: ["read_context", "open_repo", "run_safe_checks", "append_command_log"],
    primaryAction: "Open the active code project and run the smallest useful verification.",
    suggestedNext: "Continue the active development project and keep changes scoped.",
  },
  {
    id: "capture_idea",
    workflowId: "mc.workflow.capture-idea",
    title: "Capture Idea",
    area: "whiteboard",
    riskLevel: "low",
    requiresConfirmation: false,
    allowlist: ["read_context", "create_note", "append_command_log"],
    primaryAction: "Capture the idea in one sentence and decide whether it belongs to a project.",
    suggestedNext: "Write the idea down before switching context.",
  },
  {
    id: "security_status",
    workflowId: "mc.workflow.security-status",
    title: "Security Status",
    area: "infrastructure",
    riskLevel: "high",
    requiresConfirmation: true,
    allowlist: ["read_context", "read_security_status", "request_confirmation", "append_command_log"],
    primaryAction: "Review status only. Require confirmation before any agent-side action.",
    suggestedNext: "Check Windows Agent status and confirm before running anything risky.",
  },
];

export const missionSessionPresets: MissionSessionPreset[] = [
  { id: "echo-groove", name: "Echo Groove", project: "Echo Groove", mode: "studio_mode", area: "music", workflowId: "mc.workflow.studio-mode" },
  { id: "propokertv", name: "ProPokerTV", project: "ProPokerTV", mode: "development_mode", area: "development", workflowId: "mc.workflow.development-mode" },
  { id: "buxpuzzle", name: "BUXPuzzle", project: "BUXPuzzle", mode: "development_mode", area: "development", workflowId: "mc.workflow.development-mode" },
  { id: "west-security", name: "West Security", project: "West Security", mode: "security_status", area: "infrastructure", workflowId: "mc.workflow.security-status" },
];

export function createInitialMissionControlState(now = new Date().toISOString()): MissionControlState {
  return {
    activeArea: "home",
    context: {
      currentProject: "No active session",
      currentMode: "main_projects",
      lastWorkflow: "mc.workflow.main-projects",
      lastActivity: "Mission Control ready",
      sessionStart: now,
      updatedAt: now,
    },
    workflows: missionWorkflows,
    sessionPresets: missionSessionPresets,
    commandLog: [
      {
        id: `cmd-${now}`,
        workflowId: "mc.workflow.main-projects",
        label: "Mission Control initialized",
        riskLevel: "low",
        confirmationRequired: false,
        confirmed: true,
        status: "completed",
        createdAt: now,
      },
    ],
    memory: [],
    agentPolicy: {
      apiTokenStatus: "missing",
      allowlist: Array.from(new Set(missionWorkflows.flatMap((workflow) => workflow.allowlist))),
      riskLevels: ["low", "medium", "high"],
      confirmationRequiredFrom: "high",
      commandLogTarget: "local_command_log",
      persistenceTarget: "browser_local_storage",
    },
  };
}

export function hydrateMissionControlState(input: unknown): MissionControlState {
  const fallback = createInitialMissionControlState();
  if (!input || typeof input !== "object") return fallback;
  const candidate = input as Partial<MissionControlState>;
  return {
    ...fallback,
    ...candidate,
    activeArea: candidate.activeArea ?? fallback.activeArea,
    context: { ...fallback.context, ...(candidate.context ?? {}) },
    workflows: candidate.workflows?.length ? candidate.workflows : fallback.workflows,
    sessionPresets: candidate.sessionPresets?.length ? candidate.sessionPresets : fallback.sessionPresets,
    commandLog: candidate.commandLog?.length ? candidate.commandLog : fallback.commandLog,
    memory: candidate.memory ?? fallback.memory,
    agentPolicy: { ...fallback.agentPolicy, ...(candidate.agentPolicy ?? {}) },
  };
}

export function selectMissionArea(state: MissionControlState, area: MissionArea, now = new Date().toISOString()): MissionControlState {
  const workflow = state.workflows.find((candidate) => candidate.area === area) ?? state.workflows[0];
  return {
    ...state,
    activeArea: area,
    context: {
      ...state.context,
      currentMode: workflow.id,
      lastWorkflow: workflow.workflowId,
      lastActivity: `Opened ${labelMissionArea(area)}`,
      updatedAt: now,
    },
  };
}

export function startMissionSession(state: MissionControlState, presetId: string, now = new Date().toISOString()): MissionControlState {
  const preset = state.sessionPresets.find((candidate) => candidate.id === presetId);
  if (!preset) return state;
  return {
    ...state,
    activeArea: preset.area,
    context: {
      currentProject: preset.project,
      currentMode: preset.mode,
      lastWorkflow: preset.workflowId,
      lastActivity: `Started ${preset.name}`,
      sessionStart: now,
      updatedAt: now,
    },
    commandLog: [
      createCommandLogEntry({
        workflowId: preset.workflowId,
        label: `Start Session: ${preset.name}`,
        riskLevel: getWorkflowById(state, preset.workflowId)?.riskLevel ?? "low",
        createdAt: now,
        confirmed: true,
      }),
      ...state.commandLog,
    ],
  };
}

export function queueMissionWorkflow(state: MissionControlState, workflowId: string, confirmed = false, now = new Date().toISOString()): MissionControlState {
  const workflow = getWorkflowById(state, workflowId);
  if (!workflow) return state;
  const blocked = workflow.requiresConfirmation && !confirmed;
  return {
    ...state,
    activeArea: workflow.area,
    context: {
      ...state.context,
      currentMode: workflow.id,
      lastWorkflow: workflow.workflowId,
      lastActivity: blocked ? `Confirmation needed for ${workflow.title}` : `Queued ${workflow.title}`,
      updatedAt: now,
    },
    commandLog: [
      createCommandLogEntry({
        workflowId: workflow.workflowId,
        label: workflow.primaryAction,
        riskLevel: workflow.riskLevel,
        confirmationRequired: workflow.requiresConfirmation,
        confirmed,
        status: blocked ? "blocked" : "queued",
        createdAt: now,
      }),
      ...state.commandLog,
    ],
  };
}

export function captureMissionMemory(state: MissionControlState, title: string, note: string, now = new Date().toISOString()): MissionControlState {
  const cleanTitle = title.trim() || "Untitled memory";
  const cleanNote = note.trim() || "Captured without additional notes.";
  return {
    ...state,
    context: {
      ...state.context,
      lastActivity: `Captured memory: ${cleanTitle}`,
      updatedAt: now,
    },
    memory: [
      {
        id: `memory-${now}`,
        title: cleanTitle,
        note: cleanNote,
        createdAt: now,
        contextProject: state.context.currentProject,
        workflowId: state.context.lastWorkflow,
      },
      ...state.memory,
    ],
    commandLog: [
      createCommandLogEntry({
        workflowId: "mc.workflow.capture-idea",
        label: `Captured memory: ${cleanTitle}`,
        riskLevel: "low",
        createdAt: now,
        confirmed: true,
      }),
      ...state.commandLog,
    ],
  };
}

export function getMissionSuggestedActions(state: MissionControlState): MissionWorkflowTemplate[] {
  const current = state.workflows.find((workflow) => workflow.id === state.context.currentMode);
  const areaWorkflow = state.workflows.find((workflow) => workflow.area === state.activeArea);
  const main = state.workflows.find((workflow) => workflow.id === "main_projects");
  return [current, areaWorkflow, main, ...state.workflows]
    .filter((workflow): workflow is MissionWorkflowTemplate => Boolean(workflow))
    .filter((workflow, index, workflows) => workflows.findIndex((candidate) => candidate.workflowId === workflow.workflowId) === index)
    .slice(0, 3);
}

export function getMissionDecision(state: MissionControlState): string {
  const suggested = getMissionSuggestedActions(state)[0];
  if (!suggested) return "Choose a session to create context.";
  if (state.context.currentProject === "No active session") return "Start the session that matches your actual work mode.";
  return suggested.suggestedNext;
}

export function getWorkflowById(state: MissionControlState, workflowId: string): MissionWorkflowTemplate | undefined {
  return state.workflows.find((workflow) => workflow.workflowId === workflowId);
}

function createCommandLogEntry(input: {
  workflowId: string;
  label: string;
  riskLevel: MissionRiskLevel;
  createdAt: string;
  confirmationRequired?: boolean;
  confirmed?: boolean;
  status?: MissionCommandLogEntry["status"];
}): MissionCommandLogEntry {
  return {
    id: `cmd-${input.workflowId}-${input.createdAt}`,
    workflowId: input.workflowId,
    label: input.label,
    riskLevel: input.riskLevel,
    confirmationRequired: input.confirmationRequired ?? input.riskLevel === "high",
    confirmed: input.confirmed ?? input.riskLevel !== "high",
    status: input.status ?? "queued",
    createdAt: input.createdAt,
  };
}

function labelMissionArea(area: MissionArea): string {
  return missionAreas.find((candidate) => candidate.id === area)?.label ?? area;
}
