const { withGradleProperties } = require("expo/config-plugins");

module.exports = function withAndroidBuild(config) {
  // Avoid overlapping R8 with multiple native library builds on EAS.
  return withGradleProperties(config, (mod) => {
    const limits = {
      "org.gradle.parallel": "false",
      "org.gradle.workers.max": "2",
    };
    for (const [key, value] of Object.entries(limits)) {
      const entry = mod.modResults.find(
        (item) => item.type === "property" && item.key === key,
      );
      if (entry) entry.value = value;
      else mod.modResults.push({ type: "property", key, value });
    }
    return mod;
  });
};
