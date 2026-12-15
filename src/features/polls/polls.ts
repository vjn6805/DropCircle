import { requireSupabase } from "../../services/supabase";
import { config } from "../../lib/config";
import { loadLocalRooms, saveLocalRooms } from "../../services/rooms";

export interface PollOption {
  id: string;
  label: string;
  votes: number;
  votedByMe: boolean;
}

export interface Poll {
  id: string;
  question: string;
  authorName: string;
  authorUserId: string;
  status: "open" | "closed";
  options: PollOption[];
  createdAt: string;
}

interface LocalPoll {
  id: string;
  question: string;
  authorName: string;
  authorUserId: string;
  status: "open" | "closed";
  options: { id: string; label: string }[];
  votes: Record<string, string>;
  createdAt: string;
}

export async function fetchPolls(roomId: string, myUserId: string): Promise<Poll[]> {
  if (config.mode === "local") {
    const room = loadLocalRooms().find((r) => r.id === roomId);
    if (!room) return [];
    return ((room.polls as LocalPoll[]).slice().reverse()).map((p) => toLocalPoll(p, myUserId));
  }
  const client = requireSupabase();
  const { data: polls } = await client.from("polls").select("*").eq("room_id", roomId).order("created_at", { ascending: true });
  const result: Poll[] = [];
  for (const poll of polls ?? []) {
    const { data: options } = await client.from("poll_options").select("*").eq("poll_id", poll.id).order("position");
    const { data: votes } = await client.from("poll_votes").select("*").eq("poll_id", poll.id);
    const counts = new Map<string, number>();
    let votedOption = "";
    for (const vote of votes ?? []) {
      counts.set(vote.option_id, (counts.get(vote.option_id) ?? 0) + 1);
      if (vote.user_id === myUserId) votedOption = vote.option_id;
    }
    result.push({
      id: poll.id,
      question: poll.question,
      authorName: poll.author_name,
      authorUserId: poll.author_user_id,
      status: poll.status,
      createdAt: poll.created_at,
      options: (options ?? []).map((o: Record<string, unknown>) => ({
        id: String(o.id),
        label: String(o.label),
        votes: counts.get(String(o.id)) ?? 0,
        votedByMe: String(o.id) === votedOption,
      })),
    });
  }
  return result;
}

export async function createPoll(
  roomId: string,
  question: string,
  optionLabels: string[],
  authorName: string,
  authorUserId: string,
): Promise<Poll> {
  const clean = optionLabels.map((o) => o.trim()).filter(Boolean);
  if (!question.trim()) throw new Error("Ask a question first.");
  if (clean.length < 2) throw new Error("A poll needs at least two options.");
  if (clean.length > 6) throw new Error("A poll can have at most six options.");

  if (config.mode === "local") {
    const rooms = loadLocalRooms();
    const room = rooms.find((r) => r.id === roomId);
    if (!room) throw new Error("Circle not found.");
    const poll: LocalPoll = {
      id: crypto.randomUUID(),
      question: question.trim(),
      authorName,
      authorUserId,
      status: "open",
      options: clean.map((label) => ({ id: crypto.randomUUID(), label })),
      votes: {},
      createdAt: new Date().toISOString(),
    };
    (room.polls as LocalPoll[]).unshift(poll);
    saveLocalRooms(rooms);
    return toLocalPoll(poll, authorUserId);
  }

  const client = requireSupabase();
  const { data: poll, error } = await client
    .from("polls")
    .insert({ room_id: roomId, author_user_id: authorUserId, author_name: authorName, question: question.trim() })
    .select("*")
    .single();
  if (error || !poll) throw new Error(error?.message ?? "Could not create the poll.");
  const options = clean.map((label, index) => ({ poll_id: poll.id, room_id: roomId, label, position: index }));
  const { data: inserted, error: optionsError } = await client.from("poll_options").insert(options).select("*");
  if (optionsError || !inserted) throw new Error("Could not add the poll options.");
  return {
    id: poll.id,
    question: poll.question,
    authorName: poll.author_name,
    authorUserId: poll.author_user_id,
    status: poll.status,
    createdAt: poll.created_at,
    options: inserted.map((o: Record<string, unknown>) => ({ id: String(o.id), label: String(o.label), votes: 0, votedByMe: false })),
  };
}

export async function votePoll(poll: Poll, optionId: string, userId: string): Promise<Poll> {
  if (poll.status !== "open") throw new Error("This poll is closed.");
  if (config.mode === "local") {
    const rooms = loadLocalRooms();
    for (const room of rooms) {
      const found = (room.polls as LocalPoll[]).find((p) => p.id === poll.id);
      if (found) {
        found.votes[userId] = optionId;
        saveLocalRooms(rooms);
        return toLocalPoll(found, userId);
      }
    }
    throw new Error("Poll not found.");
  }
  const client = requireSupabase();
  const { error } = await client
    .from("poll_votes")
    .upsert({ poll_id: poll.id, option_id: optionId, room_id: pollRoomId(poll), user_id: userId }, { onConflict: "poll_id,user_id" });
  if (error) throw new Error(error.message);
  const refreshed = await fetchPolls(pollRoomId(poll), userId);
  return refreshed.find((p) => p.id === poll.id) ?? poll;
}

let activeRoomId = "";
export function setActivePollRoom(roomId: string) {
  activeRoomId = roomId;
}
function pollRoomId(_poll: Poll): string {
  return activeRoomId;
}

export async function closePoll(pollId: string, roomId: string): Promise<void> {
  if (config.mode === "local") {
    const rooms = loadLocalRooms();
    const room = rooms.find((r) => r.id === roomId);
    const found = (room?.polls as LocalPoll[] | undefined)?.find((p) => p.id === pollId);
    if (found) {
      found.status = "closed";
      saveLocalRooms(rooms);
    }
    return;
  }
  await requireSupabase().from("polls").update({ status: "closed" }).eq("id", pollId);
}

function toLocalPoll(poll: LocalPoll, myUserId: string): Poll {
  const counts = new Map<string, number>();
  for (const optionId of Object.values(poll.votes)) {
    counts.set(optionId, (counts.get(optionId) ?? 0) + 1);
  }
  return {
    id: poll.id,
    question: poll.question,
    authorName: poll.authorName,
    authorUserId: poll.authorUserId,
    status: poll.status,
    createdAt: poll.createdAt,
    options: poll.options.map((o) => ({
      id: o.id,
      label: o.label,
      votes: counts.get(o.id) ?? 0,
      votedByMe: poll.votes[myUserId] === o.id,
    })),
  };
}
