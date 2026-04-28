const properties = [
  {
    area: "Palm Jumeirah",
    name: "Jumeirah Sea View Apartments",
    description:
      "A high-floor home with sea views, resort-style amenities, and one of Dubai's most recognizable addresses.",
    clues: ["2 bed", "1,550 sq ft", "Beach access", "Branded tower"],
    actual: 89000,
    image: "assets/palm-jumeirah-preview.png",
  },
  {
    area: "Downtown Dubai",
    name: "Burj Khalifa district residence",
    description:
      "Steps from Dubai Mall with fountain views, hotel-grade services, and a skyline that sells the location instantly.",
    clues: ["1 bed", "915 sq ft", "Fountain view", "Prime walkability"],
    actual: 76000,
    image: "assets/downtown-dubai-preview.png",
  },
  {
    area: "Dubai Marina",
    name: "Marina promenade penthouse",
    description:
      "A bright waterfront home near restaurants, yachts, and evening foot traffic along the promenade.",
    clues: ["3 bed", "2,420 sq ft", "Marina view", "Renovated"],
    actual: 61000,
    image: "assets/dubai-marina-preview.png",
  },
  {
    area: "Dubai Hills Estate",
    name: "Park-facing family villa",
    description:
      "A newer villa community with green space, schools nearby, and easy access to the city without feeling boxed in.",
    clues: ["4 bed", "3,850 sq ft", "Private garden", "Golf nearby"],
    actual: 47000,
    image: "assets/dubai-hills-preview.png",
  },
  {
    area: "Jumeirah Village Circle",
    name: "Investor-friendly studio",
    description:
      "A compact apartment in a fast-moving rental market, built for yield hunters more than trophy buyers.",
    clues: ["Studio", "485 sq ft", "Pool deck", "High rental demand"],
    actual: 28000,
    image: "assets/jvc-preview.png",
  },
];

const state = {
  round: 0,
  score: 0,
  guesses: [],
  revealed: false,
};

const formatter = new Intl.NumberFormat("en-IN");

const els = {
  roundText: document.querySelector("#roundText"),
  scoreText: document.querySelector("#scoreText"),
  propertyArt: document.querySelector("#propertyArt"),
  areaLabel: document.querySelector("#areaLabel"),
  propertyName: document.querySelector("#propertyName"),
  propertyDescription: document.querySelector("#propertyDescription"),
  clues: document.querySelector("#clues"),
  guessInput: document.querySelector("#guessInput"),
  guessSlider: document.querySelector("#guessSlider"),
  submitGuess: document.querySelector("#submitGuess"),
  resultCard: document.querySelector("#resultCard"),
  resultKicker: document.querySelector("#resultKicker"),
  actualPrice: document.querySelector("#actualPrice"),
  resultDetail: document.querySelector("#resultDetail"),
  roundList: document.querySelector("#roundList"),
  gamePanel: document.querySelector(".game-panel"),
};

function rupees(value) {
  return `₹${formatter.format(value)}`;
}

function pointsForGuess(guess, actual) {
  const percentOff = Math.abs(guess - actual) / actual;

  if (percentOff <= 0.05) return 100;
  if (percentOff <= 0.1) return 75;
  if (percentOff <= 0.2) return 50;
  if (percentOff <= 0.35) return 25;
  return 0;
}

function verdictFor(points) {
  if (points === 100) return "Perfect market instinct";
  if (points >= 75) return "Right - very close";
  if (points >= 50) return "Right - respectable guess";
  if (points >= 25) return "Wrong - close neighborhood";
  return "Wrong - that one was a curveball";
}

function renderRoundList() {
  els.roundList.innerHTML = properties
    .map((property, index) => {
      const guess = state.guesses[index];
      const status = guess
        ? guess.points >= 50
          ? "correct"
          : "missed"
        : index === state.round
          ? "current"
          : "";
      const meta = guess ? `${guess.points} pts - guessed ${rupees(guess.value)}` : "Not played yet";

      return `
        <li class="${status}">
          <span class="round-name">${index + 1}. ${property.area}</span>
          <span class="round-meta">${meta}</span>
        </li>
      `;
    })
    .join("");
}

function renderRound() {
  const property = properties[state.round];
  const starterGuess = Math.round(property.actual * (0.72 + Math.random() * 0.28) / 500) * 500;

  state.revealed = false;
  els.gamePanel.classList.remove("is-revealed");
  els.propertyArt.classList.remove("round-enter");
  requestAnimationFrame(() => els.propertyArt.classList.add("round-enter"));
  els.roundText.textContent = `${state.round + 1} / ${properties.length}`;
  els.scoreText.textContent = `${state.score} pts`;
  els.propertyArt.innerHTML = `
    <img src="${property.image}" alt="${property.area} property preview" />
    <div class="image-badge">${property.area}</div>
  `;
  els.areaLabel.textContent = property.area;
  els.propertyName.textContent = property.name;
  els.propertyDescription.textContent = property.description;
  els.clues.innerHTML = property.clues.map((clue) => `<span>${clue}</span>`).join("");
  els.guessInput.value = starterGuess;
  els.guessSlider.value = starterGuess;
  els.guessInput.disabled = false;
  els.guessSlider.disabled = false;
  els.submitGuess.disabled = false;
  els.submitGuess.textContent = "Next";
  els.resultCard.classList.add("hidden");
  els.resultKicker.textContent = "";
  els.actualPrice.textContent = "";
  els.resultDetail.textContent = "";
  renderRoundList();
}

function revealGuess() {
  if (state.revealed) {
    goNext();
    return;
  }

  const property = properties[state.round];
  const guess = Number(els.guessInput.value);

  if (!guess || guess < 1000) {
    els.guessInput.focus();
    return;
  }

  const points = pointsForGuess(guess, property.actual);
  const difference = Math.abs(guess - property.actual);
  const resultStatus = points >= 50 ? "correct" : "missed";

  state.revealed = true;
  state.score += points;
  state.guesses[state.round] = { value: guess, points };

  els.scoreText.textContent = `${state.score} pts`;
  els.guessInput.disabled = true;
  els.guessSlider.disabled = true;
  els.submitGuess.textContent = state.round === properties.length - 1 ? "See score" : "Next";
  els.resultKicker.textContent = verdictFor(points);
  els.actualPrice.textContent = `${rupees(property.actual)} per sq ft`;
  els.resultDetail.textContent = `You were off by ${rupees(difference)} per sq ft and earned ${points} points.`;
  els.resultCard.classList.remove("correct", "missed");
  els.resultCard.classList.add(resultStatus);
  els.resultCard.classList.remove("hidden");
  els.gamePanel.classList.add("is-revealed");
  renderRoundList();
}

function renderFinalScreen() {
  const maxScore = properties.length * 100;
  const percentage = Math.round((state.score / maxScore) * 100);
  const message =
    percentage >= 80
      ? "You read Dubai prices like a seasoned broker."
      : percentage >= 55
        ? "Strong instincts. A few premium pockets still had surprises."
        : "Dubai's micro-markets can be dramatic, which is exactly why this game works.";

  els.gamePanel.innerHTML = `
    <section class="final-screen" aria-labelledby="finalTitle">
      <p class="eyebrow">Game complete</p>
      <h2 id="finalTitle">${state.score} / ${maxScore} points</h2>
      <p>${message}</p>
      <button class="restart-button" type="button">Play again</button>
    </section>
  `;

  document.querySelector(".restart-button").addEventListener("click", () => {
    window.location.reload();
  });
}

function goNext() {
  if (state.round === properties.length - 1) {
    renderFinalScreen();
    return;
  }

  state.round += 1;
  renderRound();
}

els.guessSlider.addEventListener("input", () => {
  els.guessInput.value = els.guessSlider.value;
});

els.guessInput.addEventListener("input", () => {
  const value = Number(els.guessInput.value);
  if (value >= Number(els.guessSlider.min) && value <= Number(els.guessSlider.max)) {
    els.guessSlider.value = value;
  }
});

els.submitGuess.addEventListener("click", revealGuess);

els.guessInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") revealGuess();
});

renderRound();
