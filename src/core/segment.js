const sentenceSegmenter = new Intl.Segmenter("en", {
  granularity: "sentence",
});
const wordSegmenter = new Intl.Segmenter("en", { granularity: "word" });

export function segmentText(text) {
  const paragraphs = text
    .replace(/\r\n?/g, "\n")
    .trim()
    .split(/\n[\t ]*\n+/u);
  const tokens = [];
  let sentenceIndex = 0;

  paragraphs.forEach((paragraph, paragraphIndex) => {
    const sentences = Array.from(sentenceSegmenter.segment(paragraph))
      .map(({ segment }) => segment.trim())
      .filter(Boolean);

    sentences.forEach((sentence, paragraphSentenceIndex) => {
      const sentenceTokens = Array.from(wordSegmenter.segment(sentence)).filter(
        ({ isWordLike }) => isWordLike,
      );

      sentenceTokens.forEach(({ segment: display }, sentenceTokenIndex) => {
        tokens.push({
          display,
          key: display.normalize("NFKC").toLocaleLowerCase("en-US"),
          paragraphIndex,
          paragraphSentenceIndex,
          sentenceIndex,
          sentenceTokenIndex,
          sentenceTokenCount: sentenceTokens.length,
          tokenIndex: tokens.length,
          isWordLike: true,
        });
      });
      sentenceIndex += 1;
    });
  });

  const frequencies = new Map();
  for (const token of tokens) {
    frequencies.set(token.key, (frequencies.get(token.key) ?? 0) + 1);
  }
  for (const token of tokens) {
    token.frequency = frequencies.get(token.key);
  }

  return {
    paragraphCount: paragraphs.length,
    sentenceCount: sentenceIndex,
    uniqueTokenCount: frequencies.size,
    tokens,
  };
}
