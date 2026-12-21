// ln_clues_aggregator.js
// Tổng hợp toàn bộ note lưng lửng từ ln01 -> ln05 để dò manh mối & lập kế hoạch ghép nối

(function (global) {
  "use strict";

  function collect_hooks() {
    const keys = [
      "ln01_pending_hooks",
      "ln02_pending_hooks",
      "ln03_pending_hooks",
      "ln04_pending_hooks",
      "ln05_pending_hooks"
    ];

    const present = [];
    const missing_docs = [];
    const unresolved_topics = [];
    const clues = [];

    keys.forEach((k) => {
      const hook = global[k];
      if (!hook) {
        missing_docs.push(k.replace("_pending_hooks", ".docx"));
        return;
      }
      present.push(hook.source_doc || k);
      (hook.needs_data_for || []).forEach((item) => {
        unresolved_topics.push({
          from_doc: hook.source_doc || k,
          topic: item.topic,
          missing: item.missing,
          awaiting_docx: item.awaiting_docx || []
        });
      });
      (hook.clues_in_doc || []).forEach((c) => {
        clues.push({ from_doc: hook.source_doc || k, clue: c });
      });
    });

    const summary = {
      module_id: "ln_clues_aggregator",
      present_hooks: present,
      missing_hook_docs: missing_docs,
      unresolved_count: unresolved_topics.length,
      unresolved_topics,
      clues
    };

    global.ln_clues_report = summary;
    return summary;
  }

  const api = {
    module_id: "ln_clues_aggregator",
    collect_hooks
  };

  global.ln_clues_aggregator = api;
  if (typeof global.renderModuleStatus === "function") global.renderModuleStatus();
  global.dispatchEvent(new CustomEvent("lucnham:module-ready", { detail: { id: "ln_clues_aggregator" } }));
})(window);
