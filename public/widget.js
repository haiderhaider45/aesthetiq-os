(function () {
  var script = document.currentScript;
  if (!script) return;
  var clinicSlug = script.getAttribute("data-clinic") || "aura-med-spa";
  var origin = new URL(script.src).origin;
  var themeColor = script.getAttribute("data-accent") || "#b68d65";

  var container = document.createElement("div");
  container.id = "aesthetiq-widget-root";
  container.style.position = "fixed";
  container.style.bottom = "20px";
  container.style.right = "20px";
  container.style.zIndex = "2147483000";
  container.style.fontFamily = "system-ui, -apple-system, sans-serif";

  var panel = document.createElement("div");
  panel.style.display = "none";
  panel.style.width = "390px";
  panel.style.maxWidth = "calc(100vw - 24px)";
  panel.style.height = "620px";
  panel.style.maxHeight = "calc(100vh - 100px)";
  panel.style.marginBottom = "12px";
  panel.style.borderRadius = "20px";
  panel.style.overflow = "hidden";
  panel.style.boxShadow = "0 24px 60px rgba(0,0,0,0.22)";
  panel.style.border = "1px solid rgba(0,0,0,0.08)";
  panel.style.background = "#faf7f2";

  var iframe = document.createElement("iframe");
  iframe.src = origin + "/c/" + encodeURIComponent(clinicSlug) + "?embed=1&utm_source=website_widget";
  iframe.style.width = "100%";
  iframe.style.height = "100%";
  iframe.style.border = "none";
  iframe.title = "Med Spa 24/7 AI Concierge";
  panel.appendChild(iframe);

  var btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = "✨ Ask & Book 24/7";
  btn.style.background = themeColor;
  btn.style.color = "#ffffff";
  btn.style.border = "none";
  btn.style.borderRadius = "999px";
  btn.style.padding = "13px 20px";
  btn.style.fontSize = "14px";
  btn.style.fontWeight = "600";
  btn.style.cursor = "pointer";
  btn.style.boxShadow = "0 10px 25px rgba(0,0,0,0.18)";

  btn.addEventListener("click", function () {
    var open = panel.style.display === "block";
    panel.style.display = open ? "none" : "block";
    btn.textContent = open ? "✨ Ask & Book 24/7" : "✕ Close Concierge";
  });

  container.appendChild(panel);
  container.appendChild(btn);
  document.body.appendChild(container);
})();
