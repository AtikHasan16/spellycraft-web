import { supabase } from "./supabaseClient";
import { isValidHttpsUrl, validateTicketDraft } from "../features/community/communityValidation";

const TICKET_COLUMNS =
  "id, request_type, title, description, category, steps_to_reproduce, expected_behavior, actual_behavior, affected_page, related_url, allow_public_credit, public_display_name, status, is_public, resolution_note, created_at, updated_at";
const PUBLIC_TICKET_COLUMNS =
  "id, request_type, title, description, category, public_display_name, status, resolution_note, created_at";

function throwOnError(error) {
  if (error) throw error;
}

export async function getCommunityStats() {
  const { data, error } = await supabase.rpc("get_community_stats");
  throwOnError(error);
  if (!Array.isArray(data) || data.length !== 1) {
    throw new Error("Community statistics returned an invalid response.");
  }

  return {
    developers: Number(data[0].developer_count),
    publicDevelopers: Number(data[0].public_developer_count),
    requests: Number(data[0].request_count),
    featureRequests: Number(data[0].feature_request_count),
    problemReports: Number(data[0].problem_report_count),
    underReview: Number(data[0].under_review_count),
    resolvedProblems: Number(data[0].resolved_problem_count),
    contributors: Number(data[0].contributor_count),
  };
}

export async function listPublicTickets({ requestType = "all", status = "all", page = 1, pageSize = 9 } = {}) {
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(pageSize) || pageSize < 1 || pageSize > 50) {
    throw new Error("Invalid community board pagination.");
  }

  let query = supabase
    .from("community_tickets")
    .select(PUBLIC_TICKET_COLUMNS, { count: "exact" })
    .eq("is_public", true)
    .neq("status", "pending")
    .order("created_at", { ascending: false })
    .range((page - 1) * pageSize, page * pageSize - 1);
  if (requestType !== "all") query = query.eq("request_type", requestType);
  if (status !== "all") query = query.eq("status", status);

  const { data, error, count } = await query;
  throwOnError(error);
  return { data: data || [], count: count || 0 };
}

export async function listMyTickets() {
  const { data, error } = await supabase.rpc("list_my_community_tickets");
  throwOnError(error);
  return data || [];
}

export async function submitCommunityTicket(draft) {
  const errors = validateTicketDraft(draft);
  if (Object.keys(errors).length) {
    throw new Error(Object.values(errors)[0]);
  }

  const { data, error } = await supabase
    .from("community_tickets")
    .insert({
      request_type: draft.requestType,
      title: draft.title.trim(),
      description: draft.description.trim(),
      category: draft.category,
      steps_to_reproduce: draft.requestType === "bug" ? draft.stepsToReproduce.trim() : null,
      expected_behavior: draft.requestType === "bug" ? draft.expectedBehavior.trim() : null,
      actual_behavior: draft.requestType === "bug" ? draft.actualBehavior.trim() : null,
      affected_page: draft.affectedPage?.trim() || null,
      related_url: draft.relatedUrl?.trim() || null,
      allow_public_credit: Boolean(draft.allowPublicCredit),
      public_display_name: draft.allowPublicCredit ? draft.publicDisplayName.trim() : null,
    })
    .select("id, title, status, created_at")
    .single();
  throwOnError(error);
  return data;
}

export async function listAdminTickets({ status = "all" } = {}) {
  let query = supabase
    .from("community_tickets")
    .select(TICKET_COLUMNS)
    .order("created_at", { ascending: false })
    .limit(100);
  if (status !== "all") query = query.eq("status", status);
  const { data, error } = await query;
  throwOnError(error);
  return data || [];
}

export async function reviewCommunityTicket({ id, status, isPublic, resolutionNote }) {
  const { data, error } = await supabase.rpc("review_community_ticket", {
    p_ticket_id: id,
    p_status: status,
    p_is_public: Boolean(isPublic),
    p_resolution_note: resolutionNote?.trim() || null,
  });
  throwOnError(error);
  return data;
}

export async function listPublicAttributions() {
  const { data, error } = await supabase
    .from("community_attributions")
    .select("id, display_name, contribution_type, summary, evidence_url, created_at")
    .eq("is_approved", true)
    .eq("consent_confirmed", true)
    .order("created_at", { ascending: false })
    .limit(12);
  throwOnError(error);
  return data || [];
}

export async function listAdminAttributions() {
  const { data, error } = await supabase
    .from("community_attributions")
    .select("id, display_name, contribution_type, summary, evidence_url, source_ticket_id, consent_confirmed, is_approved, created_at, updated_at")
    .order("created_at", { ascending: false })
    .limit(100);
  throwOnError(error);
  return data || [];
}

export async function saveAttribution({ id, ...attribution }) {
  const displayName = String(attribution.display_name || "").trim();
  const summary = String(attribution.summary || "").trim();
  const evidenceUrl = String(attribution.evidence_url || "").trim();
  if (!displayName || displayName.length > 100) {
    throw new Error("Contributor name must be 1–100 characters.");
  }
  if (!summary || summary.length > 1200) {
    throw new Error("Contribution summary must be 1–1,200 characters.");
  }
  if (!isValidHttpsUrl(evidenceUrl)) {
    throw new Error("Evidence links must use HTTPS.");
  }
  if (attribution.is_approved && !attribution.consent_confirmed) {
    throw new Error("Confirm contributor permission before publishing recognition.");
  }
  if (![
    "Verified bug report",
    "Implemented feature idea",
    "Merged pull request",
    "Resource contribution",
    "Community review",
    "Other",
  ].includes(attribution.contribution_type)) {
    throw new Error("Select a valid contribution type.");
  }

  const { data: authData, error: authError } = await supabase.auth.getUser();
  throwOnError(authError);
  if (!authData.user) throw new Error("Sign in as an administrator to manage recognition.");
  const payload = {
    display_name: displayName,
    contribution_type: attribution.contribution_type,
    summary,
    evidence_url: evidenceUrl,
    consent_confirmed: Boolean(attribution.consent_confirmed),
    source_ticket_id: attribution.source_ticket_id || null,
    reviewed_by: authData.user.id,
    is_approved: Boolean(attribution.is_approved && attribution.consent_confirmed),
  };
  const query = id
    ? supabase.from("community_attributions").update(payload).eq("id", id)
    : supabase.from("community_attributions").insert(payload);
  const { data, error } = await query.select("*").single();
  throwOnError(error);
  return data;
}

export async function deleteAttribution(id) {
  const { error } = await supabase.from("community_attributions").delete().eq("id", id);
  throwOnError(error);
}

const LOCAL_THREAD_KEY_PREFIX = "spellycraft_ticket_msgs_fallback_v1";

function isMissingMessageRpcError(error) {
  const code = String(error?.code || "");
  const message = `${error?.message || ""} ${error?.details || ""}`.toLowerCase();
  return (
    code === "PGRST202" ||
    code === "42883" ||
    message.includes("list_community_ticket_messages") ||
    message.includes("list_community_ticket_message_summaries") ||
    message.includes("send_community_ticket_message")
  );
}

function buildLocalSummaryMap(ticketIds) {
  const summaryMap = {};
  for (const id of ticketIds) {
    const items = readLocalThread(id);
    if (items.length > 0) {
      const latest = items[items.length - 1];
      summaryMap[id] = {
        ticket_id: id,
        last_body: String(latest.body || "").slice(0, 240),
        last_sender_role: latest.sender_role || "reporter",
        last_created_at: latest.created_at,
        last_is_mine: Boolean(latest.is_mine),
        message_count: items.length,
      };
    }
  }
  return summaryMap;
}

export async function listTicketMessageSummaries(ticketIds = []) {
  const cleanIds = [...new Set(
    (Array.isArray(ticketIds) ? ticketIds : []).filter(
      (id) => typeof id === "string" && /^[0-9a-f-]{36}$/i.test(id),
    ),
  )];
  if (cleanIds.length === 0) return {};

  const { data, error } = await supabase.rpc(
    "list_community_ticket_message_summaries",
    { p_ticket_ids: cleanIds },
  );

  if (error) {
    if (isMissingMessageRpcError(error)) {
      return buildLocalSummaryMap(cleanIds);
    }
    throw error;
  }

  const map = {};
  for (const row of data || []) {
    if (row?.ticket_id) {
      map[row.ticket_id] = {
        ...row,
        message_count: Number(row.message_count) || 1,
      };
    }
  }
  return map;
}

function readLocalThread(ticketId) {
  try {
    const raw = window.localStorage.getItem(`${LOCAL_THREAD_KEY_PREFIX}:${ticketId}`);
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalThread(ticketId, items) {
  try {
    window.localStorage.setItem(
      `${LOCAL_THREAD_KEY_PREFIX}:${ticketId}`,
      JSON.stringify(items),
    );
  } catch {
    // Ignore storage failures
  }
}

export async function listTicketMessages(ticketId) {
  if (!ticketId) return { items: [], storageMode: "vault" };
  const { data, error } = await supabase.rpc("list_community_ticket_messages", {
    p_ticket_id: ticketId,
  });

  if (error) {
    if (isMissingMessageRpcError(error)) {
      return { items: readLocalThread(ticketId), storageMode: "local" };
    }
    throw error;
  }

  return { items: data || [], storageMode: "vault" };
}

export async function sendTicketMessage({ ticketId, body, senderRole = "reporter" }) {
  const clean = String(body || "").trim();
  if (!clean || clean.length > 2000) {
    throw new Error("Message must be between 1 and 2,000 characters.");
  }

  const { data, error } = await supabase.rpc("send_community_ticket_message", {
    p_ticket_id: ticketId,
    p_body: clean,
  });

  if (error) {
    if (isMissingMessageRpcError(error)) {
      const localItem = {
        id: `local-msg-${Date.now()}`,
        ticket_id: ticketId,
        sender_role: senderRole === "admin" ? "admin" : "reporter",
        body: clean,
        created_at: new Date().toISOString(),
        is_mine: true,
      };
      const existing = readLocalThread(ticketId);
      writeLocalThread(ticketId, [...existing, localItem]);
      return { item: localItem, storageMode: "local" };
    }
    throw error;
  }

  const item = Array.isArray(data) ? data[0] : data;
  return { item, storageMode: "vault" };
}
