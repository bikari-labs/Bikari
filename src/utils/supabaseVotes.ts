import { supabase } from '../config/supabase';
import type { DebateChoice, LiveDuelVoteCount, LiveDuelVotesMap } from '../data/settleDebates';

interface DuelVoteRow {
  debate_id: string;
  votes_a: number | null;
  votes_b: number | null;
}

/**
 * Reads real live vote counts for all debates from Supabase (`duel_votes` table).
 * Never throws: returns an empty map gracefully if offline or temporarily unreachable.
 */
export async function fetchLiveDuelVotes(): Promise<LiveDuelVotesMap> {
  try {
    const { data, error } = await supabase
      .from('duel_votes')
      .select('debate_id, votes_a, votes_b');

    if (error || !Array.isArray(data)) {
      return {};
    }

    const map: LiveDuelVotesMap = {};
    for (const row of data as DuelVoteRow[]) {
      if (typeof row.debate_id === 'string' && row.debate_id.trim().length > 0) {
        map[row.debate_id] = {
          votes_a: Math.max(0, Number(row.votes_a) || 0),
          votes_b: Math.max(0, Number(row.votes_b) || 0),
        };
      }
    }
    return map;
  } catch {
    return {};
  }
}

/**
 * Casts a single real user vote in Supabase via RPC (`cast_duel_vote`)
 * and returns the updated `{ votes_a, votes_b }` counts from the database.
 */
export async function castLiveDuelVote(
  debateId: string,
  choice: DebateChoice
): Promise<LiveDuelVoteCount | null> {
  try {
    const { data, error } = await supabase.rpc('cast_duel_vote', {
      p_debate_id: debateId,
      p_choice: choice,
    });

    if (error || !data) {
      return null;
    }

    const row = Array.isArray(data)
      ? (data[0] as Partial<DuelVoteRow> | undefined)
      : (data as Partial<DuelVoteRow>);

    if (!row) return null;

    const votesA = Number(row.votes_a);
    const votesB = Number(row.votes_b);
    if (!Number.isFinite(votesA) || !Number.isFinite(votesB)) {
      return null;
    }

    return {
      votes_a: Math.max(0, votesA),
      votes_b: Math.max(0, votesB),
    };
  } catch {
    return null;
  }
}
