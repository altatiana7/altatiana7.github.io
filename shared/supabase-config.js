/* Shared public Supabase configuration & helpers for Timofey's apps.
   Note: Supabase publishable/anon keys are public client keys; security is enforced by
   Postgres RLS policies and server-side teacher passcode checks inside RPC functions. */
(function (root) {
  "use strict";

  var SUPABASE_URL = "https://lzxcmrlubhjfdhtqvqzt.supabase.co";
  var SUPABASE_ANON_KEY = "sb_publishable_PmyZRwzWne8lqprej4XJQA_XiujtjEI";
  var TEACHER_CODE_KEY = "arina-teacher-code";

  var PRACTICE_KEYS = Object.freeze({
    r0: "Not stated", r1: "False", r2: "True", r3: "False", r4: "False", r5: "True", r6: "False", r7: "False",
    r2_0: "True", r2_1: "False", r2_2: "False", r2_3: "True", r2_4: "False", r2_5: "Not stated", r2_6: "True", r2_7: "False",
    r3_0: "True", r3_1: "False", r3_2: "True", r3_3: "Not stated", r3_4: "False", r3_5: "False", r3_6: "True", r3_7: "False",
    r4_0: "False", r4_1: "True", r4_2: "True", r4_3: "False", r4_4: "False", r4_5: "True", r4_6: "False", r4_7: "Not stated"
  });

  var ESC_MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return ESC_MAP[ch];
    });
  }

  function headers() {
    return {
      apikey: SUPABASE_ANON_KEY,
      Authorization: "Bearer " + SUPABASE_ANON_KEY,
      "Content-Type": "application/json"
    };
  }

  function rpcUrl(fnName) {
    return SUPABASE_URL + "/rest/v1/rpc/" + fnName;
  }

  function getTeacherCode() {
    try {
      return root.localStorage ? (root.localStorage.getItem(TEACHER_CODE_KEY) || "") : "";
    } catch (e) {
      return "";
    }
  }

  function hasTeacherCode() {
    if (Boolean(getTeacherCode())) return true;
    try {
      if (root.top && root.top !== root && root.top.location) {
        return String(root.top.location.pathname || "").indexOf("/timofey-teacher") !== -1;
      }
    } catch (e) {}
    return false;
  }

  root.TIMOFEY_CONFIG = Object.freeze({
    supabaseUrl: SUPABASE_URL,
    supabaseAnonKey: SUPABASE_ANON_KEY,
    teacherCodeKey: TEACHER_CODE_KEY,
    practiceKeys: PRACTICE_KEYS,
    esc: esc,
    headers: headers,
    rpcUrl: rpcUrl,
    getTeacherCode: getTeacherCode,
    hasTeacherCode: hasTeacherCode
  });
})(typeof globalThis !== "undefined" ? globalThis : window);
