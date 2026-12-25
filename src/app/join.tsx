import { t } from '../i18n/index.ts';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Alert, Linking, Pressable, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { joinOnline } from '../backend/online.ts';
import { DEMO_CODE, createTestRoom } from '../backend/testRoom.ts';
import { loadProfile, setGame } from '../backend/store.ts';
import { feel } from '../fx/feedback.ts';
import { Button } from '../ui/Button.tsx';
import { BarLink, Screen } from '../ui/Screen.tsx';
import { Txt } from '../ui/Txt.tsx';
import { C } from '../ui/theme.ts';
import { Enter, POP } from '../ui/motion.tsx';

/** Pull a 4-letter room code out of a scanned QR (a join link or the bare code). */
function codeFrom(text: string): string | null {
  const m = text.match(/[?&]code=([A-Za-z]{4})/) ?? text.match(/^\s*([A-Za-z]{4})\s*$/);
  return m ? m[1].toUpperCase() : null;
}

export default function Join() {
  const params = useLocalSearchParams<{ code?: string }>();
  const [code, setCode] = useState((params.code ?? '').toUpperCase().slice(0, 4));
  const [busy, setBusy] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [perm, requestPerm] = useCameraPermissions();
  const scanned = useRef(false);
  const field = useRef<ComponentRef<typeof TextInput>>(null);

  const join = async (c = code) => {
    const profile = await loadProfile();
    if (!profile) return router.replace({ pathname: '/profile', params: { next: `/join?code=${c}` } });
    setBusy(true);
    try {
      const game = c === DEMO_CODE ? createTestRoom(profile.name, profile.avatar, 'party', 3) : await joinOnline(c, profile.name, profile.avatar);
      setGame(game);
      router.replace('/room');
    } catch (e: any) {
      scanned.current = false;
      feel('nope');
      Alert.alert(t('Could not join'), t(e.message ?? String(e)));
    } finally {
      setBusy(false);
    }
  };

  // Opened from a QR link: join straight away.
  useEffect(() => {
    if (!params.code || params.code.length !== 4) return;
    const t = setTimeout(() => join(params.code!.toUpperCase()), 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startScan = async () => {
    if (!perm?.granted) {
      const r = await requestPerm();
      if (!r.granted) {
        // After a no, only the phone's settings can turn the camera on.
        if (!r.canAskAgain) {
          Alert.alert(t('The camera is off for 4cast'), t('Turn it on in Settings, or type the code instead.'), [
            { text: t('Cancel'), style: 'cancel' },
            { text: t('Open Settings'), onPress: () => Linking.openSettings() },
          ]);
        }
        return;
      }
    }
    scanned.current = false;
    setScanning(true);
  };

  if (scanning) {
    return (
      <Screen left={<BarLink title={t('Back')} onPress={() => setScanning(false)} />} style={{ gap: 16 }}>
        <Txt f="m" size={24} center>
          {t('Scan the host’s QR code')}
        </Txt>
        <View style={{ flex: 1, overflow: 'hidden' }}>
          <CameraView
            style={{ flex: 1 }}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={({ data }) => {
              const c = codeFrom(data);
              if (!c || scanned.current) return;
              scanned.current = true;
              setScanning(false);
              setCode(c);
              join(c);
            }}
          />
        </View>
        <Button title={t('Type the code instead')} kind="ghost" onPress={() => setScanning(false)} />
      </Screen>
    );
  }

  return (
    <Screen back style={{ gap: 16 }}>
      <Txt f="l" size={30} center style={{ marginTop: 16 }}>
        {t('Enter the code')}
      </Txt>
      {/* Four boxes show the code; the real text field sits invisibly on top of them. */}
      <Pressable onPress={() => field.current?.focus()}>
        <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center' }}>
          {[0, 1, 2, 3].map((i) => (
            <Enter
              key={i}
              delay={i * 60}
              y={-60}
              style={{ flex: 1, maxWidth: 92, height: 96, backgroundColor: C.surface, borderWidth: 3, borderColor: i === Math.min(code.length, 3) ? C.ink : C.line, alignItems: 'center', justifyContent: 'center' }}
            >
              {i === code.length ? (
                <View style={{ width: 3, height: 40, backgroundColor: C.ink }} />
              ) : (
                // Each letter drops in as it is typed.
                <Enter key={code[i] ?? ''} scale={1.8} spring={POP}>
                  <Txt f="l" size={46}>
                    {code[i] ?? ' '}
                  </Txt>
                </Enter>
              )}
            </Enter>
          ))}
        </View>
        <TextInput
          ref={field}
          value={code}
          onChangeText={(v) => {
            const next = v.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 4);
            if (next.length > code.length) feel(next.length === 4 ? 'lock' : 'pop');
            setCode(next);
          }}
          accessibilityLabel={t('Enter the code')}
          autoFocus={!params.code}
          autoCapitalize="characters"
          autoCorrect={false}
          caretHidden
          maxLength={4}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.01, color: 'transparent', fontSize: 40 }}
        />
      </Pressable>
      <View style={{ gap: 8 }}>
        <Button title={t('Join')} onPress={() => join()} disabled={code.length !== 4} busy={busy} />
        <Button title={t('Scan QR code')} kind="secondary" onPress={startScan} />
      </View>
    </Screen>
  );
}
