/**
 * Supabase 연동: 카드 뒤집기 점수 저장 및 리더보드 조회
 * config.js에서 window.SUPABASE_URL, window.SUPABASE_ANON_KEY 설정 필요
 */
(function () {
  var url = window.SUPABASE_URL;
  var key = window.SUPABASE_ANON_KEY;
  var client = null;

  if (url && key && typeof supabase !== 'undefined') {
    try {
      client = supabase.createClient(url, key);
    } catch (e) {
      console.warn('Supabase client init failed:', e);
    }
  }

  function insertScore(record) {
    if (!client) return Promise.reject(new Error('Supabase not configured'));
    var body = {
      player_name: record.player_name || null,
      score: Number(record.score),
      time_seconds: Number(record.time_seconds),
      moves: Number(record.moves)
    };
    return client
      .from('card_flip_scores')
      .insert(body)
      .then(function (res) {
        if (res.error) throw res.error;
        return res;
      });
  }

  function fetchLeaderboard() {
    if (!client) return Promise.resolve([]);
    return client
      .from('card_flip_scores')
      .select('player_name, score, time_seconds, moves')
      .order('score', { ascending: true })
      .limit(10)
      .then(function (res) {
        if (res.error) throw res.error;
        return res.data || [];
      });
  }

  window.CardFlipSupabase = {
    configured: !!client,
    insertScore: client ? insertScore : null,
    fetchLeaderboard: client ? fetchLeaderboard : function () { return Promise.resolve([]); }
  };
})();
