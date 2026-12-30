import type { RulesText } from "@/features/games/lib/rulesText";

export const RULES: RulesText = {
  steps: [
    { kn: "ಮಣೆಯಲ್ಲಿ ಏಳು ಗುಳಿಗಳ ಎರಡು ಸಾಲು. ಪ್ರತಿ ಗುಳಿಯಲ್ಲಿ ಐದು ಬೀಜ. ನಿಮ್ಮ ಹತ್ತಿರದ ಸಾಲು ನಿಮ್ಮದು.", en: "The board has two rows of seven pits, with five seeds in each pit. The row nearest you is yours." },
    { kn: "ನಿಮ್ಮ ಸಾಲಿನ ಒಂದು ಗುಳಿಯ ಬೀಜಗಳನ್ನೆಲ್ಲ ತೆಗೆದು, ಮುಂದಿನ ಗುಳಿಗಳಿಗೆ ಒಂದೊಂದಾಗಿ ಹಾಕುತ್ತಾ ಹೋಗಿ. ಕೆಳಗಿನ ಸಾಲಿನಲ್ಲಿ ಎಡದಿಂದ ಬಲಕ್ಕೆ, ಮೇಲಿನ ಸಾಲಿನಲ್ಲಿ ಬಲದಿಂದ ಎಡಕ್ಕೆ.", en: "Lift all the seeds from one pit in your row and drop them one by one into the pits that follow: left to right along the bottom row, right to left along the top." },
    { kn: "ಕೈ ಖಾಲಿಯಾದಾಗ ಮುಂದಿನ ಗುಳಿಯ ಬೀಜಗಳನ್ನು ತೆಗೆದು ಮತ್ತೆ ಹಂಚಿ.", en: "When your hand is empty, lift the seeds from the next pit and go on." },
    { kn: "ಮುಂದಿನ ಗುಳಿ ಖಾಲಿ ಇದ್ದರೆ, ಅದರ ಆಚೆಯ ಗುಳಿಯ ಬೀಜಗಳೆಲ್ಲ ನಿಮಗೆ. ಅಲ್ಲಿಗೆ ಸರದಿ ಮುಗಿಯಿತು. ಎರಡು ಗುಳಿ ಸತತ ಖಾಲಿ ಇದ್ದರೆ ಏನೂ ಸಿಗದು.", en: "If the next pit is empty, you win all the seeds in the pit after it and your turn ends. Two empty pits in a row win nothing." },
    { kn: "ಒಂದು ಸಾಲು ಪೂರ್ತಿ ಖಾಲಿಯಾದಾಗ ಆಟ ಮುಗಿಯುತ್ತದೆ. ಉಳಿದ ಬೀಜಗಳು ಆ ಸಾಲಿನವರಿಗೆ. ಹೆಚ್ಚು ಬೀಜ ಗೆದ್ದವರು ಗೆದ್ದಂತೆ.", en: "The game ends when one row is completely empty. Seeds still on the board go to the owner of their row. Whoever has more seeds wins." },
  ],
  note: { kn: "ಊರಿಂದ ಊರಿಗೆ ನಿಯಮ ಬದಲಾಗುತ್ತದೆ. ಕೆಲವೆಡೆ ಎದುರಿನ ಗುಳಿಯ ಬೀಜವೂ ಸಿಗುತ್ತದೆ. ಇದು ಒಂದೇ ಸುತ್ತಿನ ಸಾದಾ ಆಟ. ಮೊದಲು ಆಡುವವರಿಗೆ ಸ್ವಲ್ಪ ಅನುಕೂಲ, ಹಾಗಾಗಿ ಸರದಿ ಬದಲಿಸಿಕೊಂಡು ಆಡಿ.", en: "Rules differ from place to place; in some, the facing pit is won too. This is the plain game, played as a single round. Starting is a small advantage, so take turns at it." },
};
