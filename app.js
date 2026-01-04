const input = document.getElementById("thoughtInput");
const form = document.getElementById("thoughtForm");
const sky = document.getElementById("sky");
const prompt = document.getElementById("prompt");

/* ---- prompt state (one-way dismissal) ---- */
let promptDismissed = false;

/* ---- active clouds for collision control ---- */
const activeClouds = [];

/* ---- utility: rectangle overlap ---- */
function rectsOverlap(a, b) {
  return !(
    a.right <= b.left ||
    a.left >= b.right ||
    a.bottom <= b.top ||
    a.top >= b.bottom
  );
}

/* ---- remove cloud from active list ---- */
function removeFromActive(el) {
  for (let i = activeClouds.length - 1; i >= 0; i--) {
    if (activeClouds[i] === el) {
      activeClouds.splice(i, 1);
      return;
    }
  }
}

/* ---- hide prompt forever once typing starts ---- */
input.addEventListener("input", () => {
  if (!promptDismissed && input.value.length > 0) {
    prompt.style.opacity = "0";
    promptDismissed = true;
  }
});

/* ---- submit thought ---- */
form.addEventListener("submit", function (event) {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) return;

  const bubble = document.createElement("div");
  bubble.className = "cloud";
  bubble.textContent = text;
  sky.appendChild(bubble);

  /* remove after animation */
  bubble.addEventListener("animationend", () => {
    removeFromActive(bubble);
    bubble.remove();
  });

  /* sideways drift */
  bubble.style.setProperty("--dx", (Math.random() * 120 - 60) + "px");

  /* position after layout settles */
  requestAnimationFrame(() => {
    const sr = sky.getBoundingClientRect();
    const ir = input.getBoundingClientRect();
    const pr = prompt.getBoundingClientRect();

    /* define forbidden zone (prompt area) */
    const promptZone = {
      left: pr.left - sr.left,
      right: pr.right - sr.left,
      top: pr.top - sr.top,
      bottom: pr.bottom - sr.top
    };

    /* base spawn: above input */
    let left = (ir.left + ir.width / 2) - sr.left;
    let top = (ir.top - sr.top) - 18;

    bubble.style.left = left + "px";
    bubble.style.top = top + "px";

    const gap = 12;
    let tries = 0;

    /* prevent overlap with prompt + other clouds */
    while (tries < 40) {
      const br = bubble.getBoundingClientRect();
      const bubbleZone = {
        left: br.left - sr.left,
        right: br.right - sr.left,
        top: br.top - sr.top,
        bottom: br.bottom - sr.top
      };

      let collided = rectsOverlap(bubbleZone, promptZone);

      if (!collided) {
        for (const other of activeClouds) {
          if (!other || !other.isConnected) continue;
          const or = other.getBoundingClientRect();
          const otherZone = {
            left: or.left - sr.left,
            right: or.right - sr.left,
            top: or.top - sr.top,
            bottom: or.bottom - sr.top
          };
          if (rectsOverlap(bubbleZone, otherZone)) {
            collided = true;
            break;
          }
        }
      }

      if (!collided) break;

      top -= bubble.getBoundingClientRect().height + gap;
      bubble.style.top = top + "px";
      tries++;
    }

    activeClouds.push(bubble);
  });

  input.value = "";
});
