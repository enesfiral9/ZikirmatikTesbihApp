const { withMainActivity } = require('@expo/config-plugins');
const { addImports } = require('@expo/config-plugins/build/android/codeMod');
const { mergeContents } = require('@expo/config-plugins/build/utils/generateCode');

module.exports = function withVolumeKeyListener(config) {
  return withMainActivity(config, (config) => {
    const { modResults } = config;
    const isJava = modResults.language === 'java';

    const withImports = addImports(
      modResults.contents,
      [
        'android.view.KeyEvent',
        'expo.modules.volumekeylistener.VolumeKeyBridge',
      ],
      isJava
    );

    const newSrc = isJava
      ? [
          '  @Override',
          '  public boolean dispatchKeyEvent(KeyEvent event) {',
          '    if (VolumeKeyBridge.INSTANCE.handleKeyEvent(event)) {',
          '      return true;',
          '    }',
          '    return super.dispatchKeyEvent(event);',
          '  }',
        ].join('\n')
      : [
          '  override fun dispatchKeyEvent(event: KeyEvent): Boolean {',
          '    if (VolumeKeyBridge.handleKeyEvent(event)) {',
          '      return true',
          '    }',
          '    return super.dispatchKeyEvent(event)',
          '  }',
        ].join('\n');

    const merged = mergeContents({
      src: withImports,
      newSrc,
      tag: 'zikirmatik-volume-key-listener',
      anchor: /class MainActivity\b[^{]*\{/,
      offset: 1,
      comment: '  //',
    });

    return {
      ...config,
      modResults: {
        ...modResults,
        contents: merged.contents,
      },
    };
  });
};

