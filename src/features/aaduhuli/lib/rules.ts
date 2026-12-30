import type { RulesText } from "@/features/games/lib/rulesText";

export const RULES: RulesText = {
  steps: [
    { kn: "ಮೊದಲ ನಡೆ ಆಡುಗಳದು. ಸರದಿಗೆ ಒಂದರಂತೆ ಹದಿನೈದು ಆಡುಗಳನ್ನು ಖಾಲಿ ಜಾಗಗಳಲ್ಲಿ ಇಡಬೇಕು. ಎಲ್ಲವನ್ನೂ ಇಟ್ಟ ಮೇಲೆ ಮಾತ್ರ ಆಡುಗಳು ನಡೆಯಬಹುದು.", en: "Goats go first. Place the fifteen goats one per turn on empty points. Goats can move only after all of them are placed." },
    { kn: "ಆಡು, ಹುಲಿ ಎರಡೂ ಗೆರೆಯ ಮೇಲೆ ಪಕ್ಕದ ಖಾಲಿ ಜಾಗಕ್ಕೆ ಒಂದು ಹೆಜ್ಜೆ ಇಡುತ್ತವೆ.", en: "Goats and tigers both step along a line to the next empty point." },
    { kn: "ಪಕ್ಕದ ಆಡಿನ ಹಿಂದಿನ ಜಾಗ ಅದೇ ಗೆರೆಯಲ್ಲಿ ಖಾಲಿ ಇದ್ದರೆ, ಹುಲಿ ಅದರ ಮೇಲೆ ಹಾರಿ ಆಡನ್ನು ಹಿಡಿಯುತ್ತದೆ. ಒಂದು ಸರದಿಗೆ ಒಂದೇ ಆಡು.", en: "A tiger takes a goat by jumping over it to the empty point just behind it on the same line. One goat per turn." },
    { kn: "ಆರು ಆಡುಗಳನ್ನು ಹಿಡಿದರೆ ಹುಲಿಗಳಿಗೆ ಗೆಲುವು. ಮೂರೂ ಹುಲಿಗಳು ಅಲುಗಾಡದಂತೆ ಕಟ್ಟಿಹಾಕಿದರೆ ಆಡುಗಳಿಗೆ ಗೆಲುವು.", en: "Tigers win by taking six goats. Goats win when none of the three tigers can move." },
  ],
  note: { kn: "ಊರಿಂದ ಊರಿಗೆ ನಿಯಮ ಸ್ವಲ್ಪ ಬದಲಾಗುತ್ತದೆ: ಕೆಲವೆಡೆ ಐದು ಆಡು, ಕೆಲವೆಡೆ ಹದಿನೈದೂ ಆಡುಗಳನ್ನು ಹಿಡಿಯಬೇಕು.", en: "Rules differ a little from place to place: some play to five goats, some to all fifteen." },
};
