// Public, invented dialogue. Both practice pages run this exact example.
(function (root) {
  const tracks = {
    en: [
      "The lights came on.",
      "We could hear the ferry.",
      "One last boat was crossing the river before dark.",
    ],
    vi: [
      "Bến tàu lên đèn.",
      "Tôi nghe tiếng còi tàu.",
      "Chuyến tàu cuối cùng vừa rời bến khi trời sắp tối.",
    ],
  };
  function lesson(lang) {
    const lines = tracks[lang === "vi" ? "vi" : "en"];
    return (
      [
        "1\n00:00:00,000 --> 00:00:02,400\n" + lines[0],
        "2\n00:00:02,200 --> 00:00:03,200\n" + lines[1],
        "3\n00:00:04,400 --> 00:00:08,700\n" + lines[2],
      ].join("\n\n") + "\n"
    );
  }
  if (typeof module !== "undefined" && module.exports) module.exports = lesson;
  else root.cueLesson = lesson;
})(globalThis);
