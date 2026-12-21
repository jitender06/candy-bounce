const {
  withGradleProperties,
  withProjectBuildGradle,
} = require("expo/config-plugins");

// Ninja schedules its own jobs independently of the Gradle worker count.
const nativeLimits = `
if (providers.gradleProperty('candyLimitNativeJobs').orNull == 'true') {
  subprojects { sub ->
    ['com.android.application', 'com.android.library'].each { pluginId ->
      sub.pluginManager.withPlugin(pluginId) {
        sub.androidComponents.finalizeDsl { androidDsl ->
          // React Native supplies the application's CMake path later.
          if (pluginId == 'com.android.application' || androidDsl.externalNativeBuild.cmake.path != null) {
            androidDsl.defaultConfig.externalNativeBuild.cmake.arguments.addAll([
              '-DCMAKE_JOB_POOLS=candy_native=2',
              '-DCMAKE_JOB_POOL_COMPILE=candy_native',
              '-DCMAKE_JOB_POOL_LINK=candy_native'
            ])
          }
        }
      }
    }
  }
}
`;

module.exports = function withAndroidBuild(config) {
  config = withProjectBuildGradle(config, (mod) => {
    if (!mod.modResults.contents.includes("candyLimitNativeJobs")) {
      // Expo's root plugin can trigger evaluation of Android subprojects.
      const marker = "apply plugin: 'expo-root-project'";
      const root = mod.modResults.contents;
      const start = root.search(/apply plugin: ["']expo-root-project["']/);
      if (start < 0) throw new Error("Missing " + marker);
      mod.modResults.contents =
        root.slice(0, start) + nativeLimits + root.slice(start);
    }
    return mod;
  });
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
