const { withAndroidManifest } = require("@expo/config-plugins");

module.exports = function withAdIdPermission(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;

    if (!manifest["uses-permission"]) {
      manifest["uses-permission"] = [];
    }

    const AD_ID_PERMISSION = "com.google.android.gms.permission.AD_ID";

    const alreadyExists = manifest["uses-permission"].some(
      (perm) => perm.$?.["android:name"] === AD_ID_PERMISSION
    );

    if (!alreadyExists) {
      manifest["uses-permission"].push({
        $: { "android:name": AD_ID_PERMISSION },
      });
    }

    return config;
  });
};
